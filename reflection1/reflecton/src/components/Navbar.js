import React from 'react';
import './Navbar.css';

const Navbar = ({ makeupColors, setMakeupColors, selectedMakeup, setSelectedMakeup }) => {
  const handleColorChange = (type, color) => {
    console.log('Color changed:', type, color);
    setMakeupColors(prev => ({
      ...prev,
      [type]: color
    }));
  };

  const renderColorPicker = () => {
    switch (selectedMakeup) {
      case 'lipstick':
        return (
          <div className="color-picker-group">
            <label className="color-picker-label" htmlFor="lipstick-color">
              Lipstick Color:
            </label>
            <input
              type="color"
              id="lipstick-color"
              className="color-picker-input"
              value={makeupColors.lipstick}
              onChange={(e) => handleColorChange('lipstick', e.target.value)}
            />
          </div>
        );
      case 'blush':
        return (
          <div className="color-picker-group">
            <label className="color-picker-label" htmlFor="blush-color">
              Blush Color:
            </label>
            <input
              type="color"
              id="blush-color"
              className="color-picker-input"
              value={makeupColors.blush}
              onChange={(e) => handleColorChange('blush', e.target.value)}
            />
          </div>
        );
      case 'eyeshadow':
        return (
          <div className="color-picker-group">
            <label className="color-picker-label" htmlFor="eyeshadow-color">
              Eyeshadow Color:
            </label>
            <input
              type="color"
              id="eyeshadow-color"
              className="color-picker-input"
              value={makeupColors.eyeshadow}
              onChange={(e) => handleColorChange('eyeshadow', e.target.value)}
            />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Title Section */}
        <h1 className="navbar-title">Virtual Makeup</h1>

        {/* Makeup Type Selection */}
        <div className="makeup-buttons">
          <button
            className={`makeup-button ${selectedMakeup === 'lipstick' ? 'active' : ''}`}
            onClick={() => setSelectedMakeup('lipstick')}
          >
            Lipstick
          </button>
          <button
            className={`makeup-button ${selectedMakeup === 'blush' ? 'active' : ''}`}
            onClick={() => setSelectedMakeup('blush')}
          >
            Blush
          </button>
          <button
            className={`makeup-button ${selectedMakeup === 'eyeshadow' ? 'active' : ''}`}
            onClick={() => setSelectedMakeup('eyeshadow')}
          >
            Eyeshadow
          </button>
        </div>

        {/* Color Picker */}
        <div className="color-pickers">
          {renderColorPicker()}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
