import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface PortalDropdownProps {
  anchorRef: React.RefObject<HTMLElement>;
  isOpen: boolean;
  onClose: () => void;
  width?: number | 'auto';
  children: React.ReactNode;
}

const PortalDropdown: React.FC<PortalDropdownProps> = ({
  anchorRef,
  isOpen,
  onClose,
  width = 400, // Increased default width to match improved ChordPicker
  children,
}) => {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [isPositioned, setIsPositioned] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [actualWidth, setActualWidth] = useState<number>(typeof width === 'number' ? width : 400);

  useEffect(() => {
    if (!isOpen || !anchorRef.current) {
      setIsPositioned(false);
      setIsVisible(false);
      return;
    }

    const updatePosition = () => {
      const anchor = anchorRef.current;
      const dropdown = dropdownRef.current;
      if (!anchor) return;

      const rect = anchor.getBoundingClientRect();
      const viewport = {
        width: window.innerWidth,
        height: window.innerHeight,
      };

      // Determine actual width
      const calculatedWidth = width === 'auto' ? rect.width : (typeof width === 'number' ? width : 400);
      setActualWidth(calculatedWidth);

      // Position below the anchor by default
      let top = rect.bottom + window.scrollY + 8;
      let left = rect.left + window.scrollX;

      // Ensure dropdown fits horizontally within viewport
      if (left + calculatedWidth > viewport.width - 16) {
        left = viewport.width - calculatedWidth - 16;
      }
      if (left < 16) {
        left = 16;
      }

      // If dropdown is already rendered, use its actual height
      let dropdownHeight = 600; // Default fallback
      if (dropdown) {
        // Get actual rendered height
        const dropdownRect = dropdown.getBoundingClientRect();
        if (dropdownRect.height > 0) {
          dropdownHeight = dropdownRect.height;
        }
      }
      
      // Get actual viewport dimensions
      const viewportHeight = Math.max(document.documentElement.clientHeight || 0, window.innerHeight || 0);
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      
      // Calculate available space
      const spaceBelow = viewportHeight - (rect.bottom - scrollTop) - 20; // 20px buffer
      const spaceAbove = (rect.top - scrollTop) - 20; // 20px buffer
      
      // Position dropdown based on available space
      if (spaceBelow >= dropdownHeight || spaceBelow >= spaceAbove) {
        // Position below anchor
        top = rect.bottom + window.scrollY + 8;
      } else {
        // Position above anchor
        top = rect.top + window.scrollY - dropdownHeight - 8;
        
        // Ensure it doesn't go above the top of the viewport
        const minTop = scrollTop + 20;
        if (top < minTop) {
          top = minTop;
        }
      }

      setPosition({ top, left });
      setIsPositioned(true);
      
      // Trigger animation after positioning
      setTimeout(() => {
        setIsVisible(true);
      }, 10);
    };

    updatePosition();

    // Update position again after a small delay to account for actual rendered height
    const timeoutId = setTimeout(() => {
      updatePosition();
    }, 50);

    const handleResize = () => updatePosition();
    const handleScroll = () => updatePosition();

    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll, true);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [isOpen, anchorRef, width, actualWidth]);

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        anchorRef.current &&
        !anchorRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose, anchorRef]);

  if (!isOpen || !isPositioned) return null;

  const style: React.CSSProperties = {
    position: 'absolute',
    top: position.top,
    left: position.left,
    width: actualWidth,
    zIndex: 1000,
    opacity: isVisible ? 1 : 0,
    transform: isVisible ? 'scale(1) translateY(0)' : 'scale(0.95) translateY(-8px)',
    transition: 'opacity 200ms cubic-bezier(0.16, 1, 0.3, 1), transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
    transformOrigin: 'top center',
  };

  return createPortal(
    <div ref={dropdownRef} style={style} data-testid="dropdown-portal">
      {children}
    </div>,
    document.body
  );
};

export default PortalDropdown;
