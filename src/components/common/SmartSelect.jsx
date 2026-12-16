import React, { useMemo } from 'react';
import Select from 'react-select';

function extractText(children) {
  if (children === null || children === undefined || typeof children === 'boolean') return '';
  if (typeof children === 'string' || typeof children === 'number') return String(children);
  if (Array.isArray(children)) return children.map(extractText).join('');
  if (React.isValidElement(children)) return extractText(children.props?.children);
  return '';
}

function parseOptionsFromChildren(children) {
  const result = [];
  React.Children.forEach(children, (child) => {
    if (!child || !React.isValidElement(child)) return;
    if (child.type === React.Fragment) {
      result.push(...parseOptionsFromChildren(child.props.children));
    } else if (child.type === 'optgroup') {
      result.push({
        label: child.props.label || '',
        options: parseOptionsFromChildren(child.props.children),
      });
    } else if (child.type === 'option') {
      const label = extractText(child.props.children).trim();
      const rawVal = child.props.value !== undefined ? child.props.value : label;
      result.push({
        value: String(rawVal),
        label: label || String(rawVal),
        isDisabled: Boolean(child.props.disabled),
      });
    }
  });
  return result;
}

function flattenOptions(opts) {
  const flat = [];
  for (const o of opts) {
    if (Array.isArray(o.options)) flat.push(...o.options);
    else flat.push(o);
  }
  return flat;
}

export default function SmartSelect({
  value,
  defaultValue,
  onChange,
  disabled = false,
  required = false,
  name,
  id,
  className = '',
  style = {},
  placeholder,
  title,
  children,
  options: propOptions,
}) {
  const parsedOptions = useMemo(
    () => (propOptions ? propOptions.map(o => ({ ...o, value: String(o.value ?? '') })) : parseOptionsFromChildren(children)),
    [children, propOptions]
  );

  const flatOptions = useMemo(() => flattenOptions(parsedOptions), [parsedOptions]);

  // Separate empty placeholder option (value === '') if present, while still keeping it selectable for clearing/reset
  const emptyOption = flatOptions.find(o => o.value === '');
  const effectivePlaceholder = placeholder || emptyOption?.label || 'Search & select...';

  const currentVal = value !== undefined && value !== null ? String(value) : (defaultValue !== undefined ? String(defaultValue) : '');
  const selectedOption = flatOptions.find(o => o.value === currentVal) || null;

  const isCompact = style?.height && parseInt(style.height, 10) <= 38;
  const minHeight = style?.height || (isCompact ? '36px' : '40px');

  const customStyles = useMemo(() => ({
    container: (base) => ({
      ...base,
      width: style?.width || '100%',
      minWidth: style?.minWidth ?? 0,
      maxWidth: style?.maxWidth || '100%',
      flex: style?.flex,
    }),
    control: (base, state) => ({
      ...base,
      background: 'var(--bg-2, var(--bg-main, #ffffff))',
      borderColor: state.isFocused ? 'var(--primary)' : 'var(--border, #e2e8f0)',
      borderRadius: style?.borderRadius || '10px',
      minHeight,
      fontSize: style?.fontSize || '13.5px',
      boxShadow: state.isFocused ? '0 0 0 3px rgba(255, 107, 0, 0.14)' : 'none',
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.65 : 1,
      '&:hover': {
        borderColor: state.isFocused ? 'var(--primary)' : 'var(--border-2, var(--border))',
      },
    }),
    valueContainer: (base) => ({
      ...base,
      padding: '0 10px',
    }),
    singleValue: (base) => ({
      ...base,
      color: 'var(--text-primary, var(--text-main, #1e293b))',
      fontWeight: style?.fontWeight || 500,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      maxWidth: '100%',
    }),
    placeholder: (base) => ({
      ...base,
      color: 'var(--text-muted, #94a3b8)',
    }),
    input: (base) => ({
      ...base,
      color: 'var(--text-primary, var(--text-main, #1e293b))',
      margin: 0,
      padding: 0,
    }),
    indicatorsContainer: (base) => ({
      ...base,
      height: minHeight,
    }),
    dropdownIndicator: (base, state) => ({
      ...base,
      padding: '0 8px',
      color: state.isFocused ? 'var(--primary)' : 'var(--text-muted)',
    }),
    clearIndicator: (base) => ({
      ...base,
      padding: '0 4px',
      color: 'var(--text-muted)',
    }),
    indicatorSeparator: () => ({ display: 'none' }),
    menuPortal: (base) => ({
      ...base,
      zIndex: 9999,
    }),
    menu: (base) => ({
      ...base,
      background: 'var(--bg-card, #ffffff)',
      border: '1px solid var(--border, #e2e8f0)',
      borderRadius: '10px',
      boxShadow: '0 12px 32px rgba(0, 0, 0, 0.14)',
      overflow: 'hidden',
      marginTop: '4px',
      minWidth: '180px',
    }),
    menuList: (base) => ({
      ...base,
      padding: '4px',
      maxHeight: '260px',
    }),
    option: (base, state) => ({
      ...base,
      background: state.isSelected
        ? 'var(--primary)'
        : state.isFocused
          ? 'var(--bg-hover, rgba(255, 107, 0, 0.08))'
          : 'transparent',
      color: state.isSelected
        ? '#ffffff'
        : 'var(--text-primary, var(--text-main, #1e293b))',
      cursor: state.isDisabled ? 'not-allowed' : 'pointer',
      opacity: state.isDisabled ? 0.5 : 1,
      borderRadius: '7px',
      padding: '8px 12px',
      fontSize: '13px',
      fontWeight: state.isSelected ? 600 : 400,
    }),
  }), [disabled, minHeight, style?.width, style?.minWidth, style?.maxWidth, style?.flex, style?.borderRadius, style?.fontSize, style?.fontWeight]);

  const handleChange = (selected) => {
    const nextVal = selected ? selected.value : '';
    if (typeof onChange === 'function') {
      onChange({ target: { value: nextVal, name, id } });
    }
  };

  return (
    <div
      style={{
        position: 'relative',
        display: style?.width ? 'inline-block' : 'block',
        width: style?.width || '100%',
        minWidth: style?.minWidth ?? 0,
        maxWidth: style?.maxWidth || '100%',
        flex: style?.flex,
        margin: style?.margin,
        marginTop: style?.marginTop,
        marginBottom: style?.marginBottom,
      }}
      title={title}
      className={className ? `smart-select-wrap ${className.replace(/\bform-control\b/g, '').trim()}` : 'smart-select-wrap'}
    >
      <Select
        inputId={id}
        name={name}
        value={selectedOption}
        onChange={handleChange}
        options={parsedOptions}
        placeholder={effectivePlaceholder}
        isSearchable
        isClearable={Boolean(emptyOption) && !required && currentVal !== ''}
        isDisabled={disabled}
        styles={customStyles}
        menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
        menuPosition="fixed"
        noOptionsMessage={() => 'No matching options'}
        classNamePrefix="smart-select"
      />
      {required && (
        <input
          tabIndex={-1}
          autoComplete="off"
          style={{
            opacity: 0,
            width: '100%',
            height: '100%',
            position: 'absolute',
            pointerEvents: 'none',
            top: 0,
            left: 0,
            zIndex: -1,
          }}
          value={currentVal}
          onChange={() => {}}
          required={required}
        />
      )}
    </div>
  );
}
