import React, { useState, useRef, useCallback } from 'react';
import { LoadScript, GoogleMap, MarkerF } from '@react-google-maps/api';
import axios from 'axios';

const containerStyle = { width: '100%', height: '500px' };

const AddDonorMap = ({ onLocationSelect }) => {
  const [center] = useState({ lat: 28.9908, lng: 77.0150 }); // Sonipat
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [addressDetails, setAddressDetails] = useState({
    city: '',
    district: '',
    state: ''
  });
  const [mapCenter, setMapCenter] = useState({ lat: 28.9908, lng: 77.0150 });
  const [coordinates, setCoordinates] = useState({ lat: null, lng: null });
  const mapRef = useRef();

  // 🖱️ CLICK - Only sets coordinates, NO address override
  const handleMapClick = useCallback((e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    
    setCoordinates({ lat, lng });
    setMapCenter({ lat, lng });
    
    // Update only coordinates in form data - NO address components
    const locationData = {
      lat, lng,
      city: addressDetails.city,      // ✅ Keep donor's input
      district: addressDetails.district, // ✅ Keep donor's input  
      state: addressDetails.state      // ✅ Keep donor's input
    };
    
    setSelectedLocation(locationData);
    onLocationSelect?.(locationData);
  }, [addressDetails, onLocationSelect]);

  // ✏️ FORM INPUT CHANGES - Donor can edit freely
  const handleFormChange = (field, value) => {
    setAddressDetails(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Update selected location with donor's manual input
    if (selectedLocation) {
      const updatedLocation = {
        ...selectedLocation,
        city: field === 'city' ? value : addressDetails.city,
        district: field === 'district' ? value : addressDetails.district,
        state: field === 'state' ? value : addressDetails.state
      };
      setSelectedLocation(updatedLocation);
      onLocationSelect?.(updatedLocation);
    }
  };

  // 🟨 DRAG MARKER - Only updates coordinates
  const handleMarkerDrag = useCallback((e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    setCoordinates({ lat, lng });
    
    if (selectedLocation) {
      const newLoc = { 
        ...selectedLocation, 
        lat, lng 
      };
      setSelectedLocation(newLoc);
      onLocationSelect?.(newLoc);
    }
  }, [selectedLocation, onLocationSelect]);

  const resetLocation = () => {
    setSelectedLocation(null);
    setAddressDetails({ city: '', district: '', state: '' });
    setCoordinates({ lat: null, lng: null });
    setMapCenter(center);
    onLocationSelect?.(null);
  };

  return (
    <div className="max-w-4xl mx-auto p-8 space-y-8">
      {/* 🗺️ MAP - SIMPLIFIED (No Search) */}
      <LoadScript googleMapsApiKey="AIzaSyComty1jvpZJn2Kh9569NhGYD3KMGX2Ixk">
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-8 rounded-3xl text-white text-center">
          <div className="text-4xl mb-6 animate-bounce">🖱️</div>
          <h2 className="text-3xl font-black mb-4">Click to Pin Location</h2>
          <p className="text-xl opacity-90 mb-6">🟨 Drag yellow pin | ✏️ Edit fields below</p>
          
          <div className="rounded-3xl overflow-hidden shadow-3xl border-4 border-blue-400">
            <GoogleMap
              ref={mapRef}
              mapContainerStyle={containerStyle}
              center={mapCenter}
              zoom={selectedLocation ? 16 : 11}
              onClick={handleMapClick}
              mapContainerClassName="cursor-crosshair"
              options={{
                gestureHandling: 'greedy',
                zoomControl: true,
                fullscreenControl: false,
                streetViewControl: false
              }}
            >
              {selectedLocation && (
                <MarkerF
                  position={selectedLocation}
                  draggable
                  onDragEnd={handleMarkerDrag}
                  icon={{
                    url: 'https://maps.google.com/mapfiles/ms/icons/yellow-dot.png',
                    scaledSize: { width: 60, height: 60 }
                  }}
                  title="Drag for exact position"
                />
              )}
            </GoogleMap>
          </div>
        </div>
      </LoadScript>

      {/* ✏️ DONOR EDITABLE FORM FIELDS */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-8 rounded-3xl text-white shadow-2xl border-4 border-purple-400">
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">✏️</div>
          <h2 className="text-4xl font-black mb-2">Edit Your Location Details</h2>
          <p className="text-xl opacity-90">Map gives coordinates only - Edit these freely</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/20 p-6 rounded-2xl backdrop-blur-sm">
            <label className="block text-lg font-bold mb-3">🏘️ City/Area</label>
            <input
              className="w-full p-4 text-xl rounded-xl bg-white/50 border-2 border-white/30 focus:border-white focus:outline-none"
              value={addressDetails.city}
              onChange={(e) => handleFormChange('city', e.target.value)}
              placeholder="Selected Area"
            />
          </div>

          <div className="bg-white/20 p-6 rounded-2xl backdrop-blur-sm">
            <label className="block text-lg font-bold mb-3">🏢 District</label>
            <input
              className="w-full p-4 text-xl rounded-xl bg-white/50 border-2 border-white/30 focus:border-white focus:outline-none"
              value={addressDetails.district}
              onChange={(e) => handleFormChange('district', e.target.value)}
              placeholder="Local Area"
            />
          </div>

          <div className="bg-white/20 p-6 rounded-2xl backdrop-blur-sm">
            <label className="block text-lg font-bold mb-3">🏛️ State</label>
            <input
              className="w-full p-4 text-xl rounded-xl bg-white/50 border-2 border-white/30 focus:border-white focus:outline-none"
              value={addressDetails.state}
              onChange={(e) => handleFormChange('state', e.target.value)}
              placeholder="Enter state manually"
            />
          </div>
        </div>

        {coordinates.lat && (
          <div className="p-6 bg-black/20 rounded-2xl font-mono text-2xl text-center mb-6">
            📍 {coordinates.lat.toFixed(4)}, {coordinates.lng.toFixed(4)}
          </div>
        )}
      </div>

      {/* ✅ SUMMARY */}
      {selectedLocation && (
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-8 rounded-3xl text-white shadow-2xl border-4 border-emerald-400 text-center">
          <div className="text-6xl animate-pulse mb-6">✅</div>
          <h2 className="text-4xl font-black mb-4">Location Ready!</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6 text-2xl">
            <div>🏘️ {addressDetails.city || 'Not set'}</div>
            <div>🏢 {addressDetails.district || 'Not set'}</div>
            <div>🏛️ {addressDetails.state || 'Not set'}</div>
          </div>
          
          <div className="flex gap-4">
            <button
              onClick={resetLocation}
              className="flex-1 bg-white/30 hover:bg-white/50 py-4 px-8 rounded-2xl font-bold text-xl border-2 border-white/40 transition-all"
            >
              ❌ Reset
            </button>
            <button
              onClick={() => navigator.clipboard.writeText(JSON.stringify(selectedLocation, null, 2))}
              className="flex-1 bg-gradient-to-r from-purple-400 to-pink-500 hover:from-purple-500 hover:to-pink-600 py-4 px-8 rounded-2xl font-bold text-xl shadow-xl transition-all"
            >
              📋 Copy JSON
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddDonorMap;
