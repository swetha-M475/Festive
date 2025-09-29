import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Book, Clock, Camera, ChefHat, Users, Volume2, VolumeX, Pause, Play, Music } from 'lucide-react';
import styles from './FestivalDetail.module.css';

const FestivalDetail = ({ 
  selectedFestival,
  selectedCountry,
  setReminders 
}) => {
  const navigate = useNavigate();
  const [isReading, setIsReading] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const speechRef = useRef(null);
  const musicRef = useRef(null);

  // Festival music URLs - you can replace these with actual festival music
  const festivalMusicMap = {
    // India
    'Diwali': 'https://www.soundjay.com/misc/sounds/diwali-music.mp3',
    'Holi': 'https://www.soundjay.com/misc/sounds/holi-music.mp3',
    'Navratri': 'https://www.soundjay.com/misc/sounds/garba-music.mp3',
    'Pongal': 'https://www.soundjay.com/misc/sounds/pongal-music.mp3',
    'Eid al-Fitr (India celebrations)': 'https://www.soundjay.com/misc/sounds/eid-music.mp3',
    
    // China
    'Chinese New Year': 'https://www.soundjay.com/misc/sounds/chinese-new-year-music.mp3',
    'Lantern Festival': 'https://www.soundjay.com/misc/sounds/lantern-festival-music.mp3',
    'Mid-Autumn Festival': 'https://www.soundjay.com/misc/sounds/mid-autumn-music.mp3',
    'Dragon Boat Festival': 'https://www.soundjay.com/misc/sounds/dragon-boat-music.mp3',
    'Qingming (Tomb Sweeping Day)': 'https://www.soundjay.com/misc/sounds/qingming-music.mp3',
    
    // Japan
    'Cherry Blossom Festival (Hanami)': 'https://www.soundjay.com/misc/sounds/sakura-music.mp3',
    'Gion Matsuri': 'https://www.soundjay.com/misc/sounds/matsuri-music.mp3',
    'Obon': 'https://www.soundjay.com/misc/sounds/obon-music.mp3',
    'Setsubun': 'https://www.soundjay.com/misc/sounds/setsubun-music.mp3',
    'Tanabata (Star Festival)': 'https://www.soundjay.com/misc/sounds/tanabata-music.mp3',
    
    // Brazil
    'Carnival (Rio)': 'https://www.soundjay.com/misc/sounds/samba-carnival.mp3',
    'Festa Junina': 'https://www.soundjay.com/misc/sounds/festa-junina.mp3',
    'Parintins Folklore Festival': 'https://www.soundjay.com/misc/sounds/parintins-music.mp3',
    'Bumba Meu Boi': 'https://www.soundjay.com/misc/sounds/bumba-meu-boi.mp3',
    'African-Brazilian Festival (Candomblé celebrations)': 'https://www.soundjay.com/misc/sounds/candomble-music.mp3',
    
    // For demo purposes, using a fallback traditional music URL
    'default': 'https://www.bensound.com/bensound-music/bensound-ukulele.mp3'
  };

  useEffect(() => {
    // Initialize music when component mounts
    if (selectedFestival) {
      initializeMusic();
    }
    
    // Cleanup when component unmounts
    return () => {
      if (musicRef.current) {
        musicRef.current.pause();
        musicRef.current = null;
      }
      if (speechRef.current) {
        window.speechSynthesis.cancel();
      }
    };
  }, [selectedFestival]);

  const initializeMusic = () => {
    if (musicRef.current) {
      musicRef.current.pause();
    }

    const musicUrl = festivalMusicMap[selectedFestival.name] || festivalMusicMap.default;
    
    const audio = new Audio(musicUrl);
    audio.loop = true;
    audio.volume = 0.3; // Set to 30% volume
    
    audio.addEventListener('loadeddata', () => {
      setIsMusicPlaying(false);
      // Auto-play music when festival opens
      playMusic();
    });

    audio.addEventListener('error', (e) => {
      console.warn('Could not load festival music, using fallback');
      // Fallback to a different audio source or handle gracefully
      const fallbackAudio = new Audio(festivalMusicMap.default);
      fallbackAudio.loop = true;
      fallbackAudio.volume = 0.3;
      musicRef.current = fallbackAudio;
    });

    musicRef.current = audio;
  };

  const playMusic = () => {
    if (musicRef.current && !isReading) {
      musicRef.current.play()
        .then(() => {
          setIsMusicPlaying(true);
        })
        .catch((error) => {
          console.warn('Music autoplay prevented by browser:', error);
          // Music will need user interaction to play
        });
    }
  };

  const pauseMusic = () => {
    if (musicRef.current) {
      musicRef.current.pause();
      setIsMusicPlaying(false);
    }
  };

  const toggleMusic = () => {
    if (!musicRef.current) return;
    
    if (isMusicPlaying) {
      pauseMusic();
    } else {
      playMusic();
    }
  };

  if (!selectedFestival) return null;

  // Get the actual country name - either from selectedCountry or from the festival object
  const festivalCountry = selectedFestival.country || selectedCountry;

  const addReminder = () => {
    const reminder = {
      id: Date.now(),
      festivalName: selectedFestival.name,
      date: selectedFestival.date,
      country: festivalCountry
    };
    setReminders(prev => [...prev, reminder]);
    alert('Reminder added successfully!');
  };

  const getTextContent = () => {
    const text = `
      ${selectedFestival.name} festival from ${festivalCountry}.
      
      Description: ${selectedFestival.description}
      
      History: ${selectedFestival.history}
      
      Traditional Dress: ${selectedFestival.dress}
      
      Traditional Food: ${selectedFestival.food.name}.
      Recipe: ${selectedFestival.food.recipe}
      Ingredients: ${selectedFestival.food.ingredients.join(', ')}.
      
      Community Posts:
      ${selectedFestival.community.map(post => 
        `${post.author} says: ${post.content}`
      ).join('. ')}
    `;
    return text;
  };

  const startReading = () => {
    if ('speechSynthesis' in window) {
      // Stop any current speech
      window.speechSynthesis.cancel();
      
      // Pause music when starting to read
      if (isMusicPlaying) {
        pauseMusic();
      }
      
      const text = getTextContent();
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Configure speech settings
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;
      
      // Try to use a more natural voice if available
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(voice => 
        voice.lang.startsWith('en') && 
        (voice.name.includes('Google') || voice.name.includes('Microsoft'))
      ) || voices.find(voice => voice.lang.startsWith('en'));
      
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onstart = () => {
        setIsReading(true);
        setIsPaused(false);
      };

      utterance.onend = () => {
        setIsReading(false);
        setIsPaused(false);
        speechRef.current = null;
        // Resume music after reading ends
        if (musicRef.current && !isMusicPlaying) {
          playMusic();
        }
      };

      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event.error);
        setIsReading(false);
        setIsPaused(false);
        alert('Sorry, there was an error with text-to-speech. Please try again.');
        // Resume music if speech fails
        if (musicRef.current && !isMusicPlaying) {
          playMusic();
        }
      };

      speechRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    } else {
      alert('Sorry, your browser does not support text-to-speech functionality.');
    }
  };

  const pauseReading = () => {
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const resumeReading = () => {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  };

  const stopReading = () => {
    window.speechSynthesis.cancel();
    setIsReading(false);
    setIsPaused(false);
    speechRef.current = null;
    // Resume music when stopping speech
    if (musicRef.current && !isMusicPlaying) {
      playMusic();
    }
  };

  const handleVoiceControl = () => {
    if (!isReading) {
      startReading();
    } else if (isPaused) {
      resumeReading();
    } else {
      pauseReading();
    }
  };

  const handleBackClick = () => {
    // Stop music when leaving festival detail
    if (musicRef.current) {
      pauseMusic();
    }
    // Stop speech if running
    if (isReading) {
      stopReading();
    }
    navigate('/festivals');
  };

  return (
    <div className={styles.festivalDetailContainer}>
      <div className={styles.detailHeader}>
        <button 
          onClick={handleBackClick} 
          className={styles.backBtn}
        >
          ← Back to Festivals
        </button>
        <div className={styles.festivalTitle}>
          <h1>{selectedFestival.name}</h1>
          <p className={styles.festivalLocation}>{festivalCountry}</p>
        </div>
        <div className={styles.headerActions}>
          <div className={styles.musicControls}>
            <button 
              onClick={toggleMusic} 
              className={`${styles.musicBtn} ${isMusicPlaying ? styles.playing : ''}`}
              title={isMusicPlaying ? 'Pause music' : 'Play music'}
            >
              {isMusicPlaying ? (
                <Pause className={styles.musicIcon} />
              ) : (
                <Music className={styles.musicIcon} />
              )}
              {isMusicPlaying ? 'Pause Music' : 'Play Music'}
            </button>
          </div>
          <div className={styles.voiceControls}>
            <button 
              onClick={handleVoiceControl} 
              className={`${styles.voiceBtn} ${isReading ? styles.reading : ''}`}
              title={
                !isReading ? 'Read aloud' : 
                isPaused ? 'Resume reading' : 
                'Pause reading'
              }
            >
              {!isReading ? (
                <Volume2 className={styles.voiceIcon} />
              ) : isPaused ? (
                <Play className={styles.voiceIcon} />
              ) : (
                <Pause className={styles.voiceIcon} />
              )}
              {!isReading ? 'Read Aloud' : isPaused ? 'Resume' : 'Pause'}
            </button>
            {isReading && (
              <button 
                onClick={stopReading} 
                className={styles.stopBtn}
                title="Stop reading"
              >
                <VolumeX className={styles.voiceIcon} />
                Stop
              </button>
            )}
          </div>
          <button onClick={addReminder} className={styles.reminderBtn}>
            <Bell className={styles.bellIcon} />
            Add Reminder
          </button>
        </div>
      </div>

      <div className={styles.detailContent}>
        <div className={styles.detailSection}>
          <h3><Book className={styles.sectionIcon} />Description</h3>
          <p>{selectedFestival.description}</p>
        </div>

        <div className={styles.detailSection}>
          <h3><Clock className={styles.sectionIcon} />History</h3>
          <p>{selectedFestival.history}</p>
        </div>

        <div className={styles.detailSection}>
          <h3><Camera className={styles.sectionIcon} />Traditional Dress</h3>
          <p>{selectedFestival.dress}</p>
        </div>

        <div className={styles.detailSection}>
          <h3><ChefHat className={styles.sectionIcon} />Traditional Food</h3>
          <div className={styles.foodSection}>
            <h4>{selectedFestival.food.name}</h4>
            <p><strong>Recipe:</strong> {selectedFestival.food.recipe}</p>
            <div className={styles.ingredients}>
              <strong>Ingredients:</strong>
              <ul>
                {selectedFestival.food.ingredients.map((ingredient, index) => (
                  <li key={index}>{ingredient}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className={styles.detailSection}>
          <h3><Camera className={styles.sectionIcon} />Gallery</h3>
          <div className={styles.imageGallery}>
            {selectedFestival.images.map((image, index) => (
              <img key={index} src={image} alt={`${selectedFestival.name} ${index + 1}`} />
            ))}
          </div>
        </div>

        <div className={styles.detailSection}>
          <h3><Users className={styles.sectionIcon} />Community Sharing</h3>
          <div className={styles.communitySection}>
            <div className={styles.addPost}>
              <textarea placeholder="Share your experience or knowledge about this festival..."></textarea>
              <button onClick={() => alert('Post shared!')}>Share Post</button>
            </div>
            <div className={styles.communityPosts}>
              {selectedFestival.community.map((post, index) => (
                <div key={index} className={styles.communityPost}>
                  <div className={styles.postHeader}>
                    <strong>{post.author}</strong>
                    <span className={styles.postDate}>{post.date}</span>
                  </div>
                  <p>{post.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FestivalDetail;