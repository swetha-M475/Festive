import React, { useState, useRef, useEffect } from 'react';
import { 
  BookOpen, 
  Camera, 
  Video, 
  Music, 
  Heart, 
  Calendar, 
  MapPin, 
  Star, 
  Edit, 
  Trash2, 
  Download, 
  Upload, 
  Search, 
  Filter,
  X,
  Save,
  Play,
  Pause,
  Volume2,
  Image,
  FileText,
  Clock,
  Tags,
  Plus
} from 'lucide-react';
import styles from './CommunityView.module.css';

const CommunityView = ({ user }) => {
  const [entries, setEntries] = useState(() => {
    // Load entries from localStorage on component mount
    const savedEntries = localStorage.getItem('festivalJournalEntries');
    return savedEntries ? JSON.parse(savedEntries) : [
      {
        id: 1,
        festivalName: "Diwali 2024",
        date: "2024-11-01",
        location: "Mumbai, India",
        mood: "joyful",
        rating: 5,
        photos: ["https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop"],
        videos: [],
        diary: "What an incredible Diwali celebration! The whole family came together to make rangoli patterns at the entrance. Mom taught me her secret recipe for gulab jamun - 3 cups of khoya, 1/4 cup flour, and the secret ingredient: a pinch of cardamom powder. The lights this year were spectacular, we used over 200 diyas around the house. The fireworks display from the terrace was breathtaking. I felt so connected to our traditions and grateful for family time.",
        music: [],
        tags: ["family", "tradition", "cooking", "lights", "gratitude"],
        weather: "Clear evening, perfect for celebrations",
        people: ["Mom", "Dad", "Sister", "Grandma"],
        recipes: ["Gulab Jamun: 3 cups khoya, 1/4 cup flour, cardamom"],
        expenses: 15000,
        memories: ["First time making rangoli", "Grandma's blessing", "Perfect family photo"],
        createdAt: "2024-11-02T10:30:00"
      }
    ];
  });

  const [showNewEntry, setShowNewEntry] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date');
  
  const [newEntry, setNewEntry] = useState({
    festivalName: '',
    date: '',
    location: '',
    mood: 'happy',
    rating: 5,
    photos: [],
    videos: [],
    diary: '',
    music: [],
    tags: [],
    weather: '',
    people: [],
    recipes: [],
    expenses: 0,
    memories: []
  });

  const fileInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const musicInputRef = useRef(null);

  const moods = [
    { value: 'joyful', emoji: '😊', color: '#4CAF50' },
    { value: 'excited', emoji: '🤩', color: '#FF9800' },
    { value: 'peaceful', emoji: '😌', color: '#2196F3' },
    { value: 'grateful', emoji: '🙏', color: '#9C27B0' },
    { value: 'nostalgic', emoji: '🥺', color: '#795548' },
    { value: 'amazed', emoji: '😍', color: '#E91E63' },
    { value: 'spiritual', emoji: '✨', color: '#673AB7' },
    { value: 'connected', emoji: '🤝', color: '#009688' }
  ];

  // Save entries to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('festivalJournalEntries', JSON.stringify(entries));
  }, [entries]);

  // Handle file uploads
  const handlePhotoUpload = (e, isEditing = false) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const photoData = {
            id: Date.now() + Math.random(),
            src: event.target.result,
            name: file.name,
            size: file.size
          };
          
          if (isEditing && editingEntry) {
            setEditingEntry(prev => ({
              ...prev,
              photos: [...prev.photos, photoData]
            }));
          } else {
            setNewEntry(prev => ({
              ...prev,
              photos: [...prev.photos, photoData]
            }));
          }
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const handleVideoUpload = (e, isEditing = false) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      if (file.type.startsWith('video/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const videoData = {
            id: Date.now() + Math.random(),
            src: event.target.result,
            name: file.name,
            size: file.size
          };
          
          if (isEditing && editingEntry) {
            setEditingEntry(prev => ({
              ...prev,
              videos: [...prev.videos, videoData]
            }));
          } else {
            setNewEntry(prev => ({
              ...prev,
              videos: [...prev.videos, videoData]
            }));
          }
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const handleMusicUpload = (e, isEditing = false) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      if (file.type.startsWith('audio/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const musicData = {
            id: Date.now() + Math.random(),
            src: event.target.result,
            name: file.name,
            size: file.size
          };
          
          if (isEditing && editingEntry) {
            setEditingEntry(prev => ({
              ...prev,
              music: [...prev.music, musicData]
            }));
          } else {
            setNewEntry(prev => ({
              ...prev,
              music: [...prev.music, musicData]
            }));
          }
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const removeMedia = (id, type, isEditing = false) => {
    const updateTarget = isEditing ? setEditingEntry : setNewEntry;
    updateTarget(prev => ({
      ...prev,
      [type]: prev[type].filter(item => item.id !== id)
    }));
  };

  const addTag = (tagText, isEditing = false) => {
    if (tagText.trim()) {
      const updateTarget = isEditing ? setEditingEntry : setNewEntry;
      updateTarget(prev => ({
        ...prev,
        tags: [...prev.tags, tagText.trim()]
      }));
    }
  };

  const removeTag = (tagToRemove, isEditing = false) => {
    const updateTarget = isEditing ? setEditingEntry : setNewEntry;
    updateTarget(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const addToList = (listName, item, isEditing = false) => {
    if (item.trim()) {
      const updateTarget = isEditing ? setEditingEntry : setNewEntry;
      updateTarget(prev => ({
        ...prev,
        [listName]: [...prev[listName], item.trim()]
      }));
    }
  };

  const removeFromList = (listName, index, isEditing = false) => {
    const updateTarget = isEditing ? setEditingEntry : setNewEntry;
    updateTarget(prev => ({
      ...prev,
      [listName]: prev[listName].filter((_, i) => i !== index)
    }));
  };

  const saveEntry = () => {
    if (!newEntry.festivalName.trim() || !newEntry.date) return;

    const entry = {
      ...newEntry,
      id: Date.now(),
      createdAt: new Date().toISOString(),
      userId: user?.id
    };

    setEntries(prev => [entry, ...prev]);
    resetForm();
  };

  const updateEntry = () => {
    if (!editingEntry) return;

    setEntries(prev => prev.map(entry => 
      entry.id === editingEntry.id ? editingEntry : entry
    ));
    setEditingEntry(null);
  };

  const deleteEntry = (id) => {
    if (window.confirm('Are you sure you want to delete this journal entry?')) {
      setEntries(prev => prev.filter(entry => entry.id !== id));
    }
  };

  const resetForm = () => {
    setNewEntry({
      festivalName: '',
      date: '',
      location: '',
      mood: 'happy',
      rating: 5,
      photos: [],
      videos: [],
      diary: '',
      music: [],
      tags: [],
      weather: '',
      people: [],
      recipes: [],
      expenses: 0,
      memories: []
    });
    setShowNewEntry(false);
  };

  const getFilteredEntries = () => {
    let filtered = [...entries];

    // Search filter
    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(entry => 
        entry.festivalName.toLowerCase().includes(search) ||
        entry.location.toLowerCase().includes(search) ||
        entry.diary.toLowerCase().includes(search) ||
        entry.tags.some(tag => tag.toLowerCase().includes(search))
      );
    }

    // Mood filter
    if (filter !== 'all') {
      filtered = filtered.filter(entry => entry.mood === filter);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.date) - new Date(a.date);
        case 'rating':
          return b.rating - a.rating;
        case 'name':
          return a.festivalName.localeCompare(b.festivalName);
        default:
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });

    return filtered;
  };

  const filteredEntries = getFilteredEntries();

  const getMoodColor = (mood) => {
    const moodData = moods.find(m => m.value === mood);
    return moodData ? moodData.color : '#666';
  };

  const getMoodEmoji = (mood) => {
    const moodData = moods.find(m => m.value === mood);
    return moodData ? moodData.emoji : '😊';
  };

  const exportEntry = (entry) => {
    const exportData = {
      ...entry,
      exportedAt: new Date().toISOString(),
      exportedBy: user?.email || 'Anonymous'
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${entry.festivalName.replace(/\s+/g, '_')}_journal.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={styles.journalContainer}>
      <div className={styles.header}>
        <h2>
          <BookOpen className={styles.sectionIcon} />
          My Festival Journal
        </h2>
        <div className={styles.stats}>
          <div className={styles.statItem}>
            <span className={styles.statNumber}>{entries.length}</span>
            <span className={styles.statLabel}>Entries</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statNumber}>{entries.reduce((sum, entry) => sum + entry.photos.length, 0)}</span>
            <span className={styles.statLabel}>Photos</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statNumber}>{entries.reduce((sum, entry) => sum + entry.videos.length, 0)}</span>
            <span className={styles.statLabel}>Videos</span>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className={styles.controls}>
        <div className={styles.searchBar}>
          <Search className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search festivals, locations, memories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
        </div>

        <div className={styles.filters}>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className={styles.filterSelect}
          >
            <option value="all">All Moods</option>
            {moods.map(mood => (
              <option key={mood.value} value={mood.value}>
                {mood.emoji} {mood.value}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className={styles.sortSelect}
          >
            <option value="date">Sort by Date</option>
            <option value="rating">Sort by Rating</option>
            <option value="name">Sort by Name</option>
          </select>
        </div>

        <button
          onClick={() => setShowNewEntry(true)}
          className={styles.newEntryBtn}
        >
          <Plus size={20} />
          New Entry
        </button>
      </div>

      {/* New Entry Form */}
      {(showNewEntry || editingEntry) && (
        <div className={styles.entryForm}>
          <div className={styles.formHeader}>
            <h3>{editingEntry ? 'Edit Entry' : 'New Journal Entry'}</h3>
            <button
              onClick={() => {
                if (editingEntry) setEditingEntry(null);
                else setShowNewEntry(false);
              }}
              className={styles.closeBtn}
            >
              <X size={20} />
            </button>
          </div>

          <div className={styles.formContent}>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>Festival Name *</label>
                <input
                  type="text"
                  value={editingEntry ? editingEntry.festivalName : newEntry.festivalName}
                  onChange={(e) => {
                    const target = editingEntry ? setEditingEntry : setNewEntry;
                    target(prev => ({ ...prev, festivalName: e.target.value }));
                  }}
                  placeholder="e.g., Diwali 2024, Christmas Morning"
                  className={styles.formInput}
                />
              </div>

              <div className={styles.formGroup}>
                <label>Date *</label>
                <input
                  type="date"
                  value={editingEntry ? editingEntry.date : newEntry.date}
                  onChange={(e) => {
                    const target = editingEntry ? setEditingEntry : setNewEntry;
                    target(prev => ({ ...prev, date: e.target.value }));
                  }}
                  className={styles.formInput}
                />
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>Location</label>
                <input
                  type="text"
                  value={editingEntry ? editingEntry.location : newEntry.location}
                  onChange={(e) => {
                    const target = editingEntry ? setEditingEntry : setNewEntry;
                    target(prev => ({ ...prev, location: e.target.value }));
                  }}
                  placeholder="City, Country"
                  className={styles.formInput}
                />
              </div>

              <div className={styles.formGroup}>
                <label>Weather</label>
                <input
                  type="text"
                  value={editingEntry ? editingEntry.weather : newEntry.weather}
                  onChange={(e) => {
                    const target = editingEntry ? setEditingEntry : setNewEntry;
                    target(prev => ({ ...prev, weather: e.target.value }));
                  }}
                  placeholder="Sunny, Rainy, Perfect evening"
                  className={styles.formInput}
                />
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>Mood</label>
                <div className={styles.moodSelector}>
                  {moods.map(mood => (
                    <button
                      key={mood.value}
                      type="button"
                      className={`${styles.moodBtn} ${(editingEntry ? editingEntry.mood : newEntry.mood) === mood.value ? styles.active : ''}`}
                      onClick={() => {
                        const target = editingEntry ? setEditingEntry : setNewEntry;
                        target(prev => ({ ...prev, mood: mood.value }));
                      }}
                      style={{ borderColor: mood.color }}
                    >
                      {mood.emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Rating</label>
                <div className={styles.starRating}>
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      className={`${styles.starBtn} ${star <= (editingEntry ? editingEntry.rating : newEntry.rating) ? styles.active : ''}`}
                      onClick={() => {
                        const target = editingEntry ? setEditingEntry : setNewEntry;
                        target(prev => ({ ...prev, rating: star }));
                      }}
                    >
                      <Star size={24} fill={star <= (editingEntry ? editingEntry.rating : newEntry.rating) ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Media Upload Sections */}
            <div className={styles.mediaSection}>
              <div className={styles.mediaUpload}>
                <label>Photos</label>
                <div className={styles.uploadArea}>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={styles.uploadBtn}
                  >
                    <Camera size={20} />
                    Add Photos
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => handlePhotoUpload(e, !!editingEntry)}
                    style={{ display: 'none' }}
                  />
                </div>
                
                {(editingEntry ? editingEntry.photos : newEntry.photos).length > 0 && (
                  <div className={styles.mediaPreview}>
                    {(editingEntry ? editingEntry.photos : newEntry.photos).map(photo => (
                      <div key={photo.id} className={styles.mediaItem}>
                        <img src={photo.src || photo} alt="Festival memory" />
                        <button
                          onClick={() => removeMedia(photo.id, 'photos', !!editingEntry)}
                          className={styles.removeMedia}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className={styles.mediaUpload}>
                <label>Videos</label>
                <div className={styles.uploadArea}>
                  <button
                    type="button"
                    onClick={() => videoInputRef.current?.click()}
                    className={styles.uploadBtn}
                  >
                    <Video size={20} />
                    Add Videos
                  </button>
                  <input
                    ref={videoInputRef}
                    type="file"
                    multiple
                    accept="video/*"
                    onChange={(e) => handleVideoUpload(e, !!editingEntry)}
                    style={{ display: 'none' }}
                  />
                </div>
                
                {(editingEntry ? editingEntry.videos : newEntry.videos).length > 0 && (
                  <div className={styles.mediaPreview}>
                    {(editingEntry ? editingEntry.videos : newEntry.videos).map(video => (
                      <div key={video.id} className={styles.mediaItem}>
                        <video src={video.src || video} controls />
                        <button
                          onClick={() => removeMedia(video.id, 'videos', !!editingEntry)}
                          className={styles.removeMedia}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className={styles.mediaUpload}>
                <label>Music/Audio</label>
                <div className={styles.uploadArea}>
                  <button
                    type="button"
                    onClick={() => musicInputRef.current?.click()}
                    className={styles.uploadBtn}
                  >
                    <Music size={20} />
                    Add Music
                  </button>
                  <input
                    ref={musicInputRef}
                    type="file"
                    multiple
                    accept="audio/*"
                    onChange={(e) => handleMusicUpload(e, !!editingEntry)}
                    style={{ display: 'none' }}
                  />
                </div>
                
                {(editingEntry ? editingEntry.music : newEntry.music).length > 0 && (
                  <div className={styles.audioList}>
                    {(editingEntry ? editingEntry.music : newEntry.music).map(audio => (
                      <div key={audio.id} className={styles.audioItem}>
                        <Volume2 size={16} />
                        <span>{audio.name}</span>
                        <audio src={audio.src || audio} controls />
                        <button
                          onClick={() => removeMedia(audio.id, 'music', !!editingEntry)}
                          className={styles.removeMedia}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Diary Section */}
            <div className={styles.formGroup}>
              <label>Diary Entry</label>
              <textarea
                value={editingEntry ? editingEntry.diary : newEntry.diary}
                onChange={(e) => {
                  const target = editingEntry ? setEditingEntry : setNewEntry;
                  target(prev => ({ ...prev, diary: e.target.value }));
                }}
                placeholder="Describe your festival experience... What happened? How did you feel? What were the highlights? Any special memories, food, traditions, or moments you want to remember?"
                className={styles.diaryTextarea}
                rows={6}
              />
            </div>

            {/* Additional Lists */}
            <div className={styles.listsSection}>
              <div className={styles.listGroup}>
                <label>People Present</label>
                <TagInput
                  items={editingEntry ? editingEntry.people : newEntry.people}
                  onAdd={(item) => addToList('people', item, !!editingEntry)}
                  onRemove={(index) => removeFromList('people', index, !!editingEntry)}
                  placeholder="Add person's name"
                />
              </div>

              <div className={styles.listGroup}>
                <label>Recipes & Food</label>
                <TagInput
                  items={editingEntry ? editingEntry.recipes : newEntry.recipes}
                  onAdd={(item) => addToList('recipes', item, !!editingEntry)}
                  onRemove={(index) => removeFromList('recipes', index, !!editingEntry)}
                  placeholder="Recipe or special food"
                />
              </div>

              <div className={styles.listGroup}>
                <label>Special Memories</label>
                <TagInput
                  items={editingEntry ? editingEntry.memories : newEntry.memories}
                  onAdd={(item) => addToList('memories', item, !!editingEntry)}
                  onRemove={(index) => removeFromList('memories', index, !!editingEntry)}
                  placeholder="A special moment"
                />
              </div>

              <div className={styles.listGroup}>
                <label>Tags</label>
                <TagInput
                  items={editingEntry ? editingEntry.tags : newEntry.tags}
                  onAdd={(item) => addTag(item, !!editingEntry)}
                  onRemove={(index) => removeTag((editingEntry ? editingEntry.tags : newEntry.tags)[index], !!editingEntry)}
                  placeholder="Add tag"
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Expenses (Optional)</label>
              <input
                type="number"
                value={editingEntry ? editingEntry.expenses : newEntry.expenses}
                onChange={(e) => {
                  const target = editingEntry ? setEditingEntry : setNewEntry;
                  target(prev => ({ ...prev, expenses: parseInt(e.target.value) || 0 }));
                }}
                placeholder="Total festival expenses"
                className={styles.formInput}
              />
            </div>

            <div className={styles.formActions}>
              <button
                onClick={() => {
                  if (editingEntry) setEditingEntry(null);
                  else setShowNewEntry(false);
                }}
                className={styles.cancelBtn}
              >
                Cancel
              </button>
              <button
                onClick={editingEntry ? updateEntry : saveEntry}
                className={styles.saveBtn}
              >
                <Save size={20} />
                {editingEntry ? 'Update Entry' : 'Save Entry'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Journal Entries */}
      <div className={styles.entriesContainer}>
        {filteredEntries.length === 0 ? (
          <div className={styles.noEntries}>
            <BookOpen className={styles.emptyIcon} />
            <p>No journal entries found.</p>
            <button
              onClick={() => setShowNewEntry(true)}
              className={styles.createFirstBtn}
            >
              Create Your First Entry
            </button>
          </div>
        ) : (
          <div className={styles.entriesList}>
            {filteredEntries.map(entry => (
              <div key={entry.id} className={styles.entry}>
                <div className={styles.entryHeader}>
                  <div className={styles.entryTitle}>
                    <h3>{entry.festivalName}</h3>
                    <div className={styles.entryMeta}>
                      <span className={styles.entryDate}>
                        <Calendar size={16} />
                        {new Date(entry.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                      {entry.location && (
                        <span className={styles.entryLocation}>
                          <MapPin size={16} />
                          {entry.location}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className={styles.entryActions}>
                    <div
                      className={styles.moodIndicator}
                      style={{ color: getMoodColor(entry.mood) }}
                      title={`Mood: ${entry.mood}`}
                    >
                      {getMoodEmoji(entry.mood)}
                    </div>
                    
                    <div className={styles.rating}>
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={16}
                          fill={i < entry.rating ? '#FFD700' : 'none'}
                          color="#FFD700"
                        />
                      ))}
                    </div>

                    <button
                      onClick={() => setEditingEntry(entry)}
                      className={styles.actionBtn}
                      title="Edit entry"
                    >
                      <Edit size={18} />
                    </button>
                    
                    <button
                      onClick={() => exportEntry(entry)}
                      className={styles.actionBtn}
                      title="Export entry"
                    >
                      <Download size={18} />
                    </button>
                    
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className={styles.actionBtn}
                      title="Delete entry"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                {entry.weather && (
                  <div className={styles.weatherInfo}>
                    <Clock size={14} />
                    {entry.weather}
                  </div>
                )}

                {/* Media Display */}
                {entry.photos.length > 0 && (
                  <div className={styles.entryPhotos}>
                    {entry.photos.slice(0, 4).map((photo, index) => (
                      <div key={index} className={styles.photoItem}>
                        <img src={photo.src || photo} alt="Festival memory" />
                        {index === 3 && entry.photos.length > 4 && (
                          <div className={styles.photoOverlay}>
                            +{entry.photos.length - 4} more
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {entry.videos.length > 0 && (
                  <div className={styles.entryVideos}>
                    <h4>Videos ({entry.videos.length})</h4>
                    <div className={styles.videosList}>
                      {entry.videos.map((video, index) => (
                        <div key={index} className={styles.videoItem}>
                          <video src={video.src || video} controls />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {entry.music.length > 0 && (
                  <div className={styles.entryMusic}>
                    <h4>
                      <Music size={16} />
                      Music & Audio ({entry.music.length})
                    </h4>
                    <div className={styles.musicList}>
                      {entry.music.map((audio, index) => (
                        <div key={index} className={styles.audioPlayer}>
                          <Volume2 size={14} />
                          <span>{audio.name}</span>
                          <audio src={audio.src || audio} controls />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {entry.diary && (
                  <div className={styles.entryDiary}>
                    <h4>
                      <FileText size={16} />
                      Diary Entry
                    </h4>
                    <p>{entry.diary}</p>
                  </div>
                )}

                {/* Additional Information */}
                <div className={styles.entryDetails}>
                  {entry.people.length > 0 && (
                    <div className={styles.detailSection}>
                      <h5>People</h5>
                      <div className={styles.tagsList}>
                        {entry.people.map((person, index) => (
                          <span key={index} className={styles.tag}>
                            {person}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {entry.recipes.length > 0 && (
                    <div className={styles.detailSection}>
                      <h5>Recipes & Food</h5>
                      <div className={styles.recipesList}>
                        {entry.recipes.map((recipe, index) => (
                          <div key={index} className={styles.recipeItem}>
                            {recipe}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {entry.memories.length > 0 && (
                    <div className={styles.detailSection}>
                      <h5>Special Memories</h5>
                      <div className={styles.memoriesList}>
                        {entry.memories.map((memory, index) => (
                          <div key={index} className={styles.memoryItem}>
                            <Heart size={12} />
                            {memory}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {entry.tags.length > 0 && (
                    <div className={styles.detailSection}>
                      <h5>Tags</h5>
                      <div className={styles.tagsList}>
                        {entry.tags.map((tag, index) => (
                          <span key={index} className={styles.tag}>
                            <Tags size={12} />
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {entry.expenses > 0 && (
                    <div className={styles.expenseInfo}>
                      <strong>Total Expenses: ₹{entry.expenses.toLocaleString()}</strong>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Tag Input Component
const TagInput = ({ items, onAdd, onRemove, placeholder }) => {
  const [inputValue, setInputValue] = useState('');

  const handleAdd = () => {
    if (inputValue.trim()) {
      onAdd(inputValue.trim());
      setInputValue('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  };

  return (
    <div className={styles.tagInput}>
      <div className={styles.tagsList}>
        {items.map((item, index) => (
          <span key={index} className={styles.tag}>
            {item}
            <button
              onClick={() => onRemove(index)}
              className={styles.removeTag}
            >
              <X size={12} />
            </button>
          </span>
        ))}
      </div>
      <div className={styles.inputRow}>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder={placeholder}
          className={styles.tagInputField}
        />
        <button
          onClick={handleAdd}
          className={styles.addBtn}
          disabled={!inputValue.trim()}
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
};

export default CommunityView;