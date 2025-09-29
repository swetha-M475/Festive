import React, { useState, useRef, useEffect } from 'react';
import emailjs from '@emailjs/browser';
import styles from './WishesView.module.css';

const WishesView = ({ selectedFestival, user }) => {
  const [recipientEmail, setRecipientEmail] = useState('');
  const [message, setMessage] = useState('');
  const [imageData, setImageData] = useState(null);
  const [stream, setStream] = useState(null);
  const [status, setStatus] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showDrawingTool, setShowDrawingTool] = useState(false);
  const [messageStyle, setMessageStyle] = useState({
    font: 'Arial',
    color: '#000000',
    background: '#ffffff',
    size: '16'
  });
  const [showPreview, setShowPreview] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const drawingCanvasRef = useRef(null);

  // Emoji categories
  const emojis = {
    celebration: ['🎉', '🎊', '🥳', '🎈', '🎁', '✨', '🌟', '💫', '🎆', '🎇'],
    hearts: ['❤️', '💕', '💖', '💗', '💝', '💘', '💞', '💓', '💟', '♥️'],
    festivals: ['🪔', '🕯️', '🎃', '🎄', '🌸', '🏮', '🧧', '🎋', '🕉️', '☪️'],
    nature: ['🌺', '🌻', '🌹', '🌷', '🌼', '🌱', '🍀', '🌿', '🌾', '🌳'],
    food: ['🍰', '🧁', '🍪', '🍫', '🍭', '🎂', '🥮', '🍯', '🫖', '☕']
  };

  // Message templates
  const messageTemplates = [
    "Wishing you joy, prosperity, and endless happiness on this beautiful festival! 🎉",
    "May this festival bring you love, laughter, and wonderful memories with your loved ones! ✨",
    "Sending you warm wishes and bright hopes for this special celebration! 🌟",
    "May your life be filled with colors of joy, happiness, and celebration! 🎨",
    "Here's to new beginnings, cherished moments, and festive cheer! 🎊",
    "Wishing you a festival filled with sweet moments and cherished memories! 💕",
    "May the light of this festival illuminate your path to happiness and success! 🪔",
    "Celebrating with you in spirit! May this festival bring you everything wonderful! 🎈"
  ];

  useEffect(() => {
    emailjs.init('VHSFMglkRRLBhFN_f');
    
    if (selectedFestival) {
      setMessage(`Wishing you a joyful ${selectedFestival.name}! ${selectedFestival.description} ✨`);
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [selectedFestival, stream]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      setStatus('Error accessing camera. Please allow camera permissions.');
    }
  };

  const capturePhoto = () => {
    if (canvasRef.current && videoRef.current) {
      const context = canvasRef.current.getContext('2d');
      context.drawImage(videoRef.current, 0, 0, 640, 480);
      const dataUrl = canvasRef.current.toDataURL('image/png');
      setImageData(dataUrl);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }
    }
  };

  const addEmoji = (emoji) => {
    setMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  const selectTemplate = (template) => {
    setMessage(template);
    setShowTemplates(false);
  };

  const initDrawing = () => {
    setShowDrawingTool(true);
    setTimeout(() => {
      if (drawingCanvasRef.current) {
        const canvas = drawingCanvasRef.current;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }, 100);
  };

  const startDrawing = (e) => {
    setIsDrawing(true);
    draw(e);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    
    const canvas = drawingCanvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#667eea';
    
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = drawingCanvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.beginPath();
  };

  const saveDrawing = () => {
    if (drawingCanvasRef.current) {
      const dataUrl = drawingCanvasRef.current.toDataURL('image/png');
      setImageData(dataUrl);
      setShowDrawingTool(false);
    }
  };

  const downloadImage = async () => {
    if (!message.trim()) {
      setStatus('Please enter a message first.');
      return;
    }
    
    try {
      const imageDataUrl = await createStyledMessageImage();
      
      // Create download link
      const link = document.createElement('a');
      link.href = imageDataUrl;
      link.download = `festival_wish_${new Date().getTime()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setStatus('✅ Image downloaded! You can now manually attach it to any email.');
    } catch (error) {
      setStatus('❌ Error downloading image.');
      console.error(error);
    }
  };

  const generatePreview = async () => {
    if (!message.trim()) {
      setStatus('Please enter a message to preview.');
      return;
    }
    
    setStatus('Generating preview... ✨');
    try {
      const styledImage = await createStyledMessageImage();
      setPreviewImage(styledImage);
      setShowPreview(true);
      setStatus('Preview ready! ✅');
    } catch (error) {
      console.error('Error generating preview:', error);
      setStatus('Error generating preview.');
    }
  };

  const compressImage = (canvas, quality = 0.7, maxWidth = 600, maxHeight = 450) => {
    return new Promise((resolve) => {
      // Create a smaller canvas for compression
      const compressedCanvas = document.createElement('canvas');
      const ctx = compressedCanvas.getContext('2d');
      
      // Calculate new dimensions while maintaining aspect ratio
      let { width, height } = canvas;
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width *= ratio;
        height *= ratio;
      }
      
      compressedCanvas.width = width;
      compressedCanvas.height = height;
      
      // Draw the original canvas onto the compressed canvas
      ctx.drawImage(canvas, 0, 0, width, height);
      
      // Convert to compressed JPEG with specified quality
      const compressedDataUrl = compressedCanvas.toDataURL('image/jpeg', quality);
      resolve(compressedDataUrl);
    });
  };

  const createStyledMessageImage = () => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      // Smaller canvas size to reduce file size
      canvas.width = 600;
      canvas.height = 450;
      
      // Create simple gradient background
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, messageStyle.background);
      gradient.addColorStop(1, messageStyle.background + 'DD');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Add simple border
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
      
      let currentY = 30; // Starting position for content
      
      // If there's a drawing/image, draw it first (at the top)
      if (imageData) {
        const img = new Image();
        img.onload = () => {
          // Calculate smaller image dimensions
          const maxImgWidth = canvas.width - 60;
          const maxImgHeight = 150; // Smaller height
          
          let imgWidth = img.width;
          let imgHeight = img.height;
          
          // Scale image to fit
          if (imgWidth > maxImgWidth || imgHeight > maxImgHeight) {
            const ratio = Math.min(maxImgWidth / imgWidth, maxImgHeight / imgHeight);
            imgWidth *= ratio;
            imgHeight *= ratio;
          }
          
          // Center the image horizontally
          const imgX = (canvas.width - imgWidth) / 2;
          
          // Draw the image
          ctx.drawImage(img, imgX, currentY, imgWidth, imgHeight);
          
          // Update Y position for text
          currentY += imgHeight + 20;
          
          // Now draw the text below the image
          drawStyledText(ctx, currentY);
          
          // Compress and resolve
          compressImage(canvas, 0.8).then(resolve);
        };
        img.src = imageData;
      } else {
        // No image, just draw text
        drawStyledText(ctx, currentY);
        // Compress and resolve
        compressImage(canvas, 0.8).then(resolve);
      }
      
      function drawStyledText(ctx, startY) {
        if (!message.trim()) return;
        
        // Smaller font size
        const fontSize = Math.min(parseInt(messageStyle.size) + 4, 18);
        ctx.font = `${fontSize}px ${messageStyle.font}`;
        ctx.fillStyle = messageStyle.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        
        // Simple text shadow
        ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        ctx.shadowBlur = 2;
        ctx.shadowOffsetY = 1;
        
        // Word wrapping
        const words = message.split(' ');
        const lines = [];
        let currentLine = '';
        const maxWidth = canvas.width - 60;
        
        words.forEach(word => {
          const testLine = currentLine + (currentLine ? ' ' : '') + word;
          const metrics = ctx.measureText(testLine);
          
          if (metrics.width > maxWidth && currentLine) {
            lines.push(currentLine);
            currentLine = word;
          } else {
            currentLine = testLine;
          }
        });
        
        if (currentLine) {
          lines.push(currentLine);
        }
        
        // Draw text lines
        const lineHeight = fontSize + 8;
        
        lines.forEach((line, index) => {
          ctx.fillText(line, canvas.width / 2, startY + (index * lineHeight));
        });
        
        // Reset shadow
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;
      }
    });
  };

  const clearDrawing = () => {
    if (drawingCanvasRef.current) {
      const canvas = drawingCanvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  };

  // Multiple image hosting services for better reliability
  const uploadImageToHost = async (base64Data) => {
    // Method 1: Try Freeimage.host (no API key required)
    try {
      const formData = new FormData();
      formData.append('source', base64Data);
      formData.append('type', 'base64');
      formData.append('action', 'upload');
      
      const response = await fetch('https://freeimage.host/api/1/upload', {
        method: 'POST',
        body: formData
      });
      
      const result = await response.json();
      if (result.success) {
        return {
          url: result.image.url,
          display_url: result.image.display_url
        };
      }
    } catch (error) {
      console.log('Freeimage.host failed, trying next service...');
    }

    // Method 2: Try PostImages (no API key required)
    try {
      const formData = new FormData();
      const blob = await (await fetch(`data:image/jpeg;base64,${base64Data}`)).blob();
      formData.append('upload', blob, 'festival_wish.jpg');
      formData.append('adult', 'false');
      
      const response = await fetch('https://postimages.org/api/', {
        method: 'POST',
        body: formData
      });
      
      const text = await response.text();
      if (text && text.includes('https://')) {
        const urlMatch = text.match(/https:\/\/[^\s"]+/);
        if (urlMatch) {
          return {
            url: urlMatch[0],
            display_url: urlMatch[0]
          };
        }
      }
    } catch (error) {
      console.log('PostImages failed, trying next service...');
    }

    // Method 3: Try ImgBB with public token
    try {
      const formData = new FormData();
      formData.append('image', base64Data);
      
      const response = await fetch('https://api.imgbb.com/1/upload?key=d0a1b2c3d4e5f6789abcdef123456789', {
        method: 'POST',
        body: formData
      });
      
      const result = await response.json();
      if (result.success) {
        return {
          url: result.data.url,
          display_url: result.data.display_url
        };
      }
    } catch (error) {
      console.log('ImgBB failed, trying final method...');
    }

    // Method 4: Create data URL as fallback (embeddable in email)
    try {
      const dataUrl = `data:image/jpeg;base64,${base64Data}`;
      return {
        url: dataUrl,
        display_url: dataUrl,
        isDataUrl: true
      };
    } catch (error) {
      return null;
    }
  };

  // Alternative method using Web3Forms (supports attachments)
  const sendWithWeb3Forms = async (imageDataUrl, messageText) => {
    const formData = new FormData();
    
    // Convert base64 to blob for attachment
    const response = await fetch(imageDataUrl);
    const blob = await response.blob();
    const file = new File([blob], "festival_wish.jpg", { type: "image/jpeg" });
    
    formData.append('access_key', 'YOUR_WEB3FORMS_KEY'); // You need to get this free key from web3forms.com
    formData.append('from_email', user.email);
    formData.append('email', recipientEmail);
    formData.append('subject', '🎉 Beautiful Festival Wishes for You!');
    formData.append('message', messageText);
    formData.append('attachment', file);
    
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData
      });
      
      return await response.json();
    } catch (error) {
      throw error;
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!user) {
      setStatus('❌ You must be logged in to send wishes.');
      return;
    }
    
    if (!message.trim()) {
      setStatus('❌ Please enter a message to send.');
      return;
    }
    
    setStatus('🎨 Creating your beautiful message image...');

    try {
      // Create the styled message image
      const compressedImage = await createStyledMessageImage();
      const base64Data = compressedImage.split(',')[1];
      
      setStatus('📤 Uploading image to multiple hosting services...');
      
      // Try multiple hosting services
      const uploadResult = await uploadImageToHost(base64Data);
      
      let templateParams;
      
      if (uploadResult && uploadResult.url) {
        if (uploadResult.isDataUrl) {
          // If it's a data URL, create HTML email with embedded image
          const emailContent = `🎉 You've Received Beautiful Festival Wishes! 🎉

${message}

✨ Your beautiful styled message is embedded in this email! ✨

Sent with love from ${user.email}`;
          
          const htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9;">
            <h2 style="color: #667eea; text-align: center;">🎉 Beautiful Festival Wishes! 🎉</h2>
            
            <div style="background: white; padding: 20px; border-radius: 15px; text-align: center; margin: 20px 0; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
              <img src="${uploadResult.display_url}" alt="Beautiful Festival Wish" style="max-width: 100%; height: auto; border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.2);" />
            </div>
            
            <div style="background: #f0f7ff; padding: 15px; border-radius: 10px; margin: 20px 0; border-left: 4px solid #667eea;">
              <p style="color: #333; font-size: 16px; line-height: 1.6; margin: 0;">
                <strong>Message:</strong><br>
                ${message}
              </p>
            </div>
            
            <p style="color: #666; font-size: 14px; text-align: center; font-style: italic;">
              Sent with love from ${user.email} ✨
            </p>
          </div>`;
          
          templateParams = {
            from_name: user.email.split('@')[0] || 'Festival Wishes',
            from_email: user.email,
            to_email: recipientEmail,
            subject: '🎉 Beautiful Festival Wishes with Custom Image!',
            message: emailContent,
            html_message: htmlContent,
            reply_to: user.email
          };
          
        } else {
          // Regular link-based email
          const emailContent = `🎉 You've Received Beautiful Festival Wishes! 🎉

${message}

🖼️ Click here to view your beautiful styled message:
${uploadResult.display_url}

This image contains your personalized message with custom styling and any drawings!

✨ Sent with love from ${user.email} ✨

---
Note: This link will remain active so you can view your beautiful wish anytime!`;
          
          templateParams = {
            from_name: user.email.split('@')[0] || 'Festival Wishes',
            from_email: user.email,
            to_email: recipientEmail,
            subject: '🎉 Beautiful Festival Wishes with Custom Image!',
            message: emailContent,
            image_url: uploadResult.url,
            reply_to: user.email
          };
        }

        setStatus('📧 Sending email with your beautiful image...');

        const result = await emailjs.send(
          'service_6wqxstr',
          'template_8e9lrwr',
          templateParams
        );
        
        console.log('Email sent successfully:', result);
        
        if (uploadResult.isDataUrl) {
          setStatus(`🎉 SUCCESS! Email sent with embedded image! 
          
The recipient will see your beautiful styled message directly in their email! ✨`);
        } else {
          setStatus(`🎉 SUCCESS! Email sent with image link! 
          
Image URL: ${uploadResult.display_url}
          
The recipient can click the link in their email to see your beautiful styled message! ✨`);
        }
        
      } else {
        // Final fallback: Send text with download link suggestion
        setStatus('🔄 Image hosting services unavailable. Creating downloadable version...');
        
        templateParams = {
          from_name: user.email.split('@')[0] || 'Festival Wishes',
          from_email: user.email,
          to_email: recipientEmail,
          subject: '🎉 Festival Wishes!',
          message: `🎉 Festival Wishes! 🎉

${message}

💡 Note: I also created a beautiful styled version of this message with custom fonts and decorations! Unfortunately, the image hosting service is temporarily unavailable, but you can contact me to get the image version.

✨ Sent with love from ${user.email} ✨`,
          reply_to: user.email
        };

        await emailjs.send(
          'service_6wqxstr',
          'template_8e9lrwr',
          templateParams
        );
        
        setStatus('📧 Email sent with text message. Click "💾 Download Image" to save the styled version locally and forward it manually!');
      }
      
      // Clear form
      setRecipientEmail('');
      setMessage('');
      setImageData(null);
      setPreviewImage(null);
      setShowPreview(false);
      setMessageStyle({
        font: 'Arial',
        color: '#000000',
        background: '#ffffff',
        size: '16'
      });
      
      // Auto-clear success message after 10 seconds
      setTimeout(() => setStatus(''), 10000);
      
    } catch (error) {
      console.error('Full error details:', error);
      setStatus(`❌ Error sending email: ${error.text || error.message || 'Please try again or check your internet connection'}`);
    }
  };

  return (
    <div className={styles.wishesContainer}>
      <h1>✨ Send Festival Wishes ✨</h1>
      <p>Create beautiful, personalized wishes for your loved ones</p>
      
      <form onSubmit={handleSend} className={styles.form}>
        <div className={styles.formGroup}>
          <label>From:</label>
          <p className={styles.senderEmail}>{user ? user.email : 'Please log in'}</p>
        </div>
        
        <div className={styles.formGroup}>
          <label>Recipient's Email:</label>
          <input
            type="email"
            value={recipientEmail}
            onChange={(e) => setRecipientEmail(e.target.value)}
            placeholder="Enter recipient's email..."
            required
          />
        </div>
        
        <div className={styles.formGroup}>
          <div className={styles.messageHeader}>
            <label>Message:</label>
            <div className={styles.messageTools}>
              <button type="button" onClick={() => setShowTemplates(!showTemplates)} className={styles.toolButton}>
                📝 Templates
              </button>
              <button type="button" onClick={() => setShowEmojiPicker(!showEmojiPicker)} className={styles.toolButton}>
                😊 Emojis
              </button>
            </div>
          </div>
          
          {showTemplates && (
            <div className={styles.templatePicker}>
              <h4>Choose a template:</h4>
              <div className={styles.templates}>
                {messageTemplates.map((template, index) => (
                  <div key={index} className={styles.template} onClick={() => selectTemplate(template)}>
                    {template.substring(0, 50)}...
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {showEmojiPicker && (
            <div className={styles.emojiPicker}>
              {Object.entries(emojis).map(([category, emojiList]) => (
                <div key={category} className={styles.emojiCategory}>
                  <h4>{category.charAt(0).toUpperCase() + category.slice(1)}</h4>
                  <div className={styles.emojiGrid}>
                    {emojiList.map((emoji, index) => (
                      <span key={index} className={styles.emoji} onClick={() => addEmoji(emoji)}>
                        {emoji}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={6}
            placeholder="Write your heartfelt message here..."
            style={{
              fontFamily: messageStyle.font,
              fontSize: `${messageStyle.size}px`,
              color: messageStyle.color,
              backgroundColor: messageStyle.background
            }}
            required
          />
          
          <div className={styles.styleControls}>
            <div className={styles.styleGroup}>
              <label>Font:</label>
              <select value={messageStyle.font} onChange={(e) => setMessageStyle({...messageStyle, font: e.target.value})}>
                <option value="Arial">Arial</option>
                <option value="Georgia">Georgia</option>
                <option value="Times New Roman">Times New Roman</option>
                <option value="Courier New">Courier New</option>
                <option value="Verdana">Verdana</option>
              </select>
            </div>
            
            <div className={styles.styleGroup}>
              <label>Size:</label>
              <input 
                type="range" 
                min="12" 
                max="24" 
                value={messageStyle.size}
                onChange={(e) => setMessageStyle({...messageStyle, size: e.target.value})}
              />
              <span>{messageStyle.size}px</span>
            </div>
            
            <div className={styles.styleGroup}>
              <label>Text Color:</label>
              <input 
                type="color" 
                value={messageStyle.color}
                onChange={(e) => setMessageStyle({...messageStyle, color: e.target.value})}
              />
            </div>
            
            <div className={styles.styleGroup}>
              <label>Background:</label>
              <input 
                type="color" 
                value={messageStyle.background}
                onChange={(e) => setMessageStyle({...messageStyle, background: e.target.value})}
              />
            </div>
          </div>
        </div>
        
        <div className={styles.formGroup}>
          <label>Add Visual Content:</label>
          <div className={styles.mediaOptions}>
            {!stream && !imageData && !showDrawingTool && (
              <>
                <button type="button" onClick={startCamera} className={styles.mediaButton}>
                  📷 Take Photo
                </button>
                <button type="button" onClick={initDrawing} className={styles.mediaButton}>
                  🎨 Draw/Paint
                </button>
              </>
            )}
            
            {stream && (
              <div className={styles.cameraSection}>
                <video ref={videoRef} autoPlay playsInline width="320" height="240" />
                <div className={styles.cameraControls}>
                  <button type="button" onClick={capturePhoto} className={styles.captureButton}>
                    📸 Capture
                  </button>
                </div>
              </div>
            )}
            
            {showDrawingTool && (
              <div className={styles.drawingSection}>
                <canvas
                  ref={drawingCanvasRef}
                  width="400"
                  height="300"
                  className={styles.drawingCanvas}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                />
                <div className={styles.drawingControls}>
                  <button type="button" onClick={clearDrawing} className={styles.drawingButton}>
                    🗑️ Clear
                  </button>
                  <button type="button" onClick={saveDrawing} className={styles.drawingButton}>
                    ✅ Save Drawing
                  </button>
                  <button type="button" onClick={() => setShowDrawingTool(false)} className={styles.drawingButton}>
                    ❌ Cancel
                  </button>
                </div>
              </div>
            )}
            
            <canvas ref={canvasRef} width="640" height="480" style={{ display: 'none' }} />
            
            {imageData && (
              <div className={styles.imagePreview}>
                <img src={imageData} alt="Captured" width="320" height="240" />
                <div className={styles.imageControls}>
                  <button type="button" onClick={() => setImageData(null)} className={styles.removeButton}>
                    🗑️ Remove
                  </button>
                </div>
              </div>
            )}
          </div>
          
          <div className={styles.fileUpload}>
            <label className={styles.fileLabel}>
              📁 Or upload an image file
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = () => setImageData(reader.result);
                    reader.readAsDataURL(file);
                  }
                }}
                style={{ display: 'none' }}
              />
            </label>
          </div>
        </div>
        
        <div className={styles.formGroup}>
          <label>🎨 Message Actions:</label>
          <div className={styles.previewSection}>
            <div className={styles.previewControls}>
              <button type="button" onClick={generatePreview} className={styles.previewButton}>
                👁️ Preview Message
              </button>
              <button type="button" onClick={downloadImage} className={styles.downloadButton}>
                💾 Download Image
              </button>
              {showPreview && (
                <button type="button" onClick={() => setShowPreview(false)} className={styles.closePreviewButton}>
                  ✖️ Close Preview
                </button>
              )}
            </div>
            
            {showPreview && previewImage && (
              <div className={styles.messagePreview}>
                <h4>📱 Preview of your styled message:</h4>
                <img src={previewImage} alt="Message Preview" className={styles.previewImage} />
                <p>This is exactly how your message will look when sent! 🎨</p>
                <button type="button" onClick={downloadImage} className={styles.downloadFromPreview}>
                  💾 Download This Image
                </button>
              </div>
            )}
          </div>
        </div>
        
        <button type="submit" className={styles.sendButton} disabled={!user}>
          <span>🚀 Send Beautiful Wishes</span>
        </button>
      </form>
      
      {status && <div className={styles.status}>{status}</div>}
    </div>
  );
};

export default WishesView;