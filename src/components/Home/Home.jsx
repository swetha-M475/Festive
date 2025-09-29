import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Search, Users } from 'lucide-react';
import styles from './Home.module.css';

const Home = ({ 
  searchTerm, 
  setSearchTerm, 
  setSelectedCountry, 
  festivalData 
}) => {
  const navigate = useNavigate();

  const handleSearch = () => {
    if (searchTerm.trim()) {
      // Navigate to festivals route to show search results
      navigate('/festivals');
      setSelectedCountry('search'); // Set a special flag for search mode
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleSearchIconClick = () => {
    handleSearch();
  };

  return (
    <div className={styles.homeContainer}>
      <div className={styles.heroSection}>
        <h1>Festival Explorer</h1>
        <p>Discover the rich cultural heritage and vibrant festivals from around the world</p>
        <div className={styles.searchBar}>
          <Search 
            className={styles.searchIcon} 
            onClick={handleSearchIconClick}
            style={{ cursor: 'pointer' }}
          />
          <input
            type="text"
            placeholder="Search festivals, countries, or cultures..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={handleKeyPress}
          />
        </div>
      </div>
      
      <div className={styles.featuredCountries}>
        <h2>Explore Countries</h2>
        <div className={styles.countryGrid}>
          {Object.keys(festivalData).map(country => (
            <div
              key={country}
              className={styles.countryCard}
              onClick={() => {
                setSelectedCountry(country);
                navigate('/festivals');
              }}
            >
              <MapPin className={styles.countryIcon} />
              <h3>{country}</h3>
              <p>{festivalData[country].length} Festivals</p>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.statsSection}>
        <div className={styles.statItem}>
          <Calendar className={styles.statIcon} />
          <h3>50+</h3>
          <p>Festivals</p>
        </div>
        <div className={styles.statItem}>
          <MapPin className={styles.statIcon} />
          <h3>10</h3>
          <p>Countries</p>
        </div>
      </div>
    </div>
  );
};

export default Home;