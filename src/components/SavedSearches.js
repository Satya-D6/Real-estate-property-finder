import React from 'react';

function SavedSearches({ searches, onLoadSearch, onDeleteSearch, onBack }) {
  return (
    <div data-testid="saved-searches-container" className="saved-searches">
      <button onClick={onBack} style={{ marginBottom: '20px' }}>
        ← Back to Properties
      </button>

      <h1>Saved Searches</h1>

      {searches.length === 0 ? (
        <div data-testid="no-saved-searches" style={{ padding: '40px', textAlign: 'center', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
          <p>No saved searches yet.</p>
          <p>Create a search on the properties page and save it to see it here.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '20px' }}>
          {searches.map((search) => (
            <div
              key={search.id}
              data-testid={`saved-search-${search.id}`}
              style={{
                padding: '20px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                backgroundColor: '#fff'
              }}
            >
              <h3>Search #{search.id}</h3>
              <div style={{ marginBottom: '15px', color: '#666' }}>
                <p><strong>Location:</strong> {search.filters.location || 'Any'}</p>
                <p><strong>Radius:</strong> {search.filters.radius} km</p>
                <p><strong>Price Range:</strong> ${search.filters.priceMin.toLocaleString()} - ${search.filters.priceMax.toLocaleString()}</p>
                <p><strong>Bedrooms:</strong> {search.filters.bedrooms === 0 ? 'Any' : search.filters.bedrooms + '+'}</p>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  data-testid={`load-search-${search.id}`}
                  onClick={() => onLoadSearch(search.id)}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: '#4CAF50',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Load Search
                </button>
                <button
                  data-testid={`delete-search-${search.id}`}
                  onClick={() => onDeleteSearch(search.id)}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: '#f44336',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SavedSearches;
