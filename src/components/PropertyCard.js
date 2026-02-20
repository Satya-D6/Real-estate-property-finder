import React from 'react';

function PropertyCard({ property, onSelect }) {
  return (
    <div
      data-testid={`property-card-${property.id}`}
      className="property-card"
      onClick={onSelect}
      style={{
        padding: '15px',
        border: '1px solid #ddd',
        borderRadius: '8px',
        cursor: 'pointer',
        marginBottom: '10px',
        transition: 'all 0.3s ease',
      }}
    >
      <h3 data-testid={`property-title-${property.id}`}>{property.title}</h3>
      <p data-testid={`property-price-${property.id}`} style={{ fontSize: '20px', fontWeight: 'bold', color: '#2196F3' }}>
        ${property.price.toLocaleString()}
      </p>
      <p data-testid={`property-address-${property.id}`}>
        {property.address}, {property.city}, {property.state} {property.zipcode}
      </p>
      <div style={{ marginTop: '10px', fontSize: '14px', color: '#666' }}>
        <span>{property.bedrooms} bd</span> • <span>{property.bathrooms} ba</span> • <span>{property.sqft.toLocaleString()} sqft</span>
      </div>
      <button
        data-testid={`save-property-${property.id}`}
        onClick={(e) => {
          e.stopPropagation();
          alert(`Property ${property.id} saved!`);
        }}
        style={{
          marginTop: '10px',
          padding: '8px 15px',
          backgroundColor: '#f44336',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
        }}
      >
        Save Property
      </button>
      <span
        data-latitude={property.latitude}
        data-longitude={property.longitude}
        style={{ display: 'none' }}
      ></span>
    </div>
  );
}

export default PropertyCard;
