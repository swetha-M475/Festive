import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Heart } from 'lucide-react';
import styles from './FestivalsList.module.css';

const FestivalsList = ({ 
  selectedCountry, 
  festivalData, 
  setSelectedFestival,
  favorites,
  setFavorites,
  searchTerm 
}) => {
  const navigate = useNavigate();

  // Function to get festivals based on whether we're searching or viewing a specific country
  const getFestivals = () => {
    if (selectedCountry === 'search') {
      // Search mode - get all festivals and filter by search term
      const allFestivals = [];
      Object.keys(festivalData).forEach(country => {
        festivalData[country].forEach(festival => {
          allFestivals.push({ ...festival, country });
        });
      });
      
      if (!searchTerm.trim()) return allFestivals;
      
      return allFestivals.filter(festival => 
        festival.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        festival.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        festival.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
        festival.history.toLowerCase().includes(searchTerm.toLowerCase()) ||
        festival.dress.toLowerCase().includes(searchTerm.toLowerCase()) ||
        festival.food.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    } else {
      // Country-specific mode
      return selectedCountry ? festivalData[selectedCountry]?.map(festival => ({ ...festival, country: selectedCountry })) || [] : [];
    }
  };

  const festivals = getFestivals();
  const isSearchMode = selectedCountry === 'search';
  
  return (
    <div className={styles.festivalsContainer}>
      <div className={styles.festivalsHeader}>
        <button 
          onClick={() => navigate('/home')} 
          className={styles.backBtn}
        >
          ← Back to {isSearchMode ? 'Home' : 'Countries'}
        </button>
        <h2>
          {isSearchMode 
            ? searchTerm.trim() 
              ? `Search Results for "${searchTerm}"` 
              : 'All Festivals'
            : `Festivals in ${selectedCountry}`
          }
        </h2>
      </div>
      
      {festivals.length === 0 && isSearchMode && searchTerm.trim() && (
        <div className={styles.noResults}>
          <p>No festivals found matching "{searchTerm}". Try searching for different keywords.</p>
        </div>
      )}
      
      <div className={styles.festivalsGrid}>
        {festivals.map((festival, index) => (
          <div
            key={`${festival.country}-${festival.id || index}`}
            className={styles.festivalCard}
            onClick={() => {
              setSelectedFestival(festival);
              navigate('/festival-detail');
            }}
          >
            <div className={styles.festivalImage}>
              <img src={festival.images[0]} alt={festival.name} />
              <div className={styles.festivalOverlay}>
                <Heart
                  className={`${styles.favoriteIcon} ${
                    favorites.includes(festival.id) ? styles.favorited : ''
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setFavorites(prev => 
                      prev.includes(festival.id) 
                        ? prev.filter(id => id !== festival.id)
                        : [...prev, festival.id]
                    );
                  }}
                />
              </div>
            </div>
            <div className={styles.festivalInfo}>
              <h3>{festival.name}</h3>
              {isSearchMode && (
                <p className={styles.festivalCountry}>
                  📍 {festival.country}
                </p>
              )}
              <p className={styles.festivalDate}>
                <Calendar className={styles.dateIcon} />
                {new Date(festival.date).toLocaleDateString()}
              </p>
              <p className={styles.festivalDescription}>{festival.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FestivalsList;