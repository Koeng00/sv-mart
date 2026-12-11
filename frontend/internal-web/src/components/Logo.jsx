import React from 'react';

function Logo({ size = 'normal' }) {
  const isLarge = size === 'large';
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', userSelect: 'none' }}>
      <svg
        width={isLarge ? 52 : 38}
        height={isLarge ? 42 : 30}
        viewBox="0 0 64 52"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* ឆ្នូតល្បឿនខាងឆ្វេង */}
        <rect x="2" y="12" width="14" height="4" rx="2" fill="#FF7A00" />
        <rect x="6" y="21" width="12" height="4" rx="2" fill="#FFA800" />
        <rect x="2" y="30" width="15" height="4" rx="2" fill="#FF7A00" />
        {/* តួរទេះទិញទំនិញ */}
        <path
          d="M18 10H24L29 33H51L56 16H26"
          stroke="#FF7A00"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="42" r="4" fill="#FF7A00" />
        <circle cx="48" cy="42" r="4" fill="#FF7A00" />
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
        <span style={{ fontSize: isLarge ? '30px' : '22px', fontWeight: 900, letterSpacing: '0.5px' }}>
          <span style={{ color: '#FF7A00' }}>SV</span>{' '}
          <span className="logo-mart-text">Mart</span>
        </span>
        {isLarge && (
          <span style={{ fontSize: '11px', letterSpacing: '2px', color: '#888', marginTop: '4px', fontWeight: 600 }}>
            FAST • FRESH • SMART
          </span>
        )}
      </div>
    </div>
  );
}

export default Logo;