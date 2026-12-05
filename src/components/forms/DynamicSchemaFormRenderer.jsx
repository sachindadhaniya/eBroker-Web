import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { getApiBaseUrl } from '@/utils/apiBase';

/**
 * DynamicSchemaFormRenderer
 * Universal Dynamic Form & Wizard Component driven entirely by Zero-Code Admin Metadata.
 * Supports Trilingual Labels (EN/GU/HI), Conditional Visibility, Indian Units, and Wizard Navigation.
 */
const DynamicSchemaFormRenderer = ({
  formCode,
  initialValues = {},
  locale = 'en',
  onSubmit,
  isSubmitting = false,
  readOnly = false,
}) => {
  const [schema, setSchema] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [formData, setFormData] = useState(initialValues);
  const [validationErrors, setValidationErrors] = useState({});

  // Fetch form schema from API
  useEffect(() => {
    let isMounted = true;
    const fetchSchema = async () => {
      try {
        setLoading(true);
        setError(null);
        const baseUrl = getApiBaseUrl();
        const response = await axios.get(`${baseUrl}/v1/forms/${formCode}`, {
          params: { locale },
        });

        if (isMounted) {
          if (response.data && response.data.data) {
            setSchema(response.data.data);
            // Initialize default values for radio/select fields if not in initialValues
            const defaults = { ...initialValues };
            response.data.data.steps?.forEach((step) => {
              step.fields?.forEach((f) => {
                if (defaults[f.field_key] === undefined) {
                  const defaultOpt = f.options?.find((o) => o.is_default);
                  if (defaultOpt) {
                    defaults[f.field_key] = defaultOpt.key;
                  }
                  if (f.default_unit && defaults[`${f.field_key}_unit`] === undefined) {
                    defaults[`${f.field_key}_unit`] = f.default_unit;
                  }
                }
              });
            });
            setFormData(defaults);
          } else {
            setError('Failed to load form definition.');
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || 'Error loading dynamic schema form.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (formCode) {
      fetchSchema();
    }

    return () => {
      isMounted = false;
    };
  }, [formCode, locale]);

  // Evaluate conditional visibility for any field
  const isFieldVisible = (field) => {
    if (!field.conditional_visibility) return true;

    const cond = field.conditional_visibility;
    const fieldKey = cond.field_key;
    if (!fieldKey) return true;

    const actual = formData[fieldKey];
    const expected = cond.value;
    const op = (cond.operator || 'EQUALS').toUpperCase();

    switch (op) {
      case 'EQUALS':
      case '==':
        return String(actual) === String(expected);
      case 'NOT_EQUALS':
      case '!=':
        return String(actual) !== String(expected);
      case 'IN':
        return Array.isArray(expected) ? expected.includes(actual) : String(expected).split(',').includes(String(actual));
      case 'NOT_EMPTY':
        return actual !== undefined && actual !== null && actual !== '';
      case 'EMPTY':
        return actual === undefined || actual === null || actual === '';
      default:
        return true;
    }
  };

  // Handle value change
  const handleChange = (fieldKey, val) => {
    setFormData((prev) => ({
      ...prev,
      [fieldKey]: val,
    }));

    if (validationErrors[fieldKey]) {
      setValidationErrors((prev) => {
        const copy = { ...prev };
        delete copy[fieldKey];
        return copy;
      });
    }
  };

  // Validate the active step before advancing
  const validateStep = (stepIdx) => {
    if (!schema?.steps || !schema.steps[stepIdx]) return true;

    const currentStep = schema.steps[stepIdx];
    const errors = {};

    currentStep.fields.forEach((field) => {
      if (!isFieldVisible(field)) return;

      if (field.is_required) {
        const val = formData[field.field_key];
        if (val === undefined || val === null || val === '' || (Array.isArray(val) && val.length === 0)) {
          errors[field.field_key] = `${field.label || field.field_key} is required`;
        }
      }
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStepIndex)) {
      if (currentStepIndex < schema.steps.length - 1) {
        setCurrentStepIndex((prev) => prev + 1);
      }
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateStep(currentStepIndex)) {
      if (onSubmit) {
        onSubmit(formData);
      }
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" role="status">
          <span className="sr-only">Loading Form...</span>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Loading dynamic form schema...</p>
      </div>
    );
  }

  if (error || !schema) {
    return (
      <div className="p-4 rounded-xl border border-destructive/30 bg-destructive/10 text-destructive text-center text-sm">
        <h6 className="font-semibold">{error || 'Form schema could not be loaded.'}</h6>
      </div>
    );
  }

  const steps = schema.steps || [];
  const activeStep = steps[currentStepIndex] || { fields: [] };

  const inputBaseClass = (hasErr) =>
    `w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 ${
      hasErr ? 'border-destructive' : 'border-input'
    }`;

  return (
    <div className="dynamic-schema-form-container bg-card text-card-foreground border border-border shadow-card rounded-2xl overflow-hidden">
      {/* Wizard Header Progress Bar */}
      {steps.length > 1 && (
        <div className="bg-muted/50 border-b border-border p-4 md:p-5">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs uppercase font-bold text-primary">
              Step {currentStepIndex + 1} of {steps.length}: {activeStep.title}
            </span>
            <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
              {Math.round(((currentStepIndex + 1) / steps.length) * 100)}%
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-primary h-full transition-all duration-300 rounded-full"
              role="progressbar"
              style={{ width: `${((currentStepIndex + 1) / steps.length) * 100}%` }}
            ></div>
          </div>

          {/* Step Navigation Pills */}
          <div className="flex flex-wrap gap-2 mt-3">
            {steps.map((st, idx) => (
              <button
                key={st.step_key}
                type="button"
                className={`rounded-full px-3 py-1 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  idx === currentStepIndex
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : idx < currentStepIndex
                    ? 'border border-primary/40 bg-primary/10 text-primary'
                    : 'border border-border bg-card text-muted-foreground opacity-70 hover:opacity-100'
                }`}
                onClick={() => {
                  if (idx < currentStepIndex || validateStep(currentStepIndex)) {
                    setCurrentStepIndex(idx);
                  }
                }}
              >
                <span className="me-1">{st.step_number}.</span> {st.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Wizard Body Fields Grid */}
      <form onSubmit={handleSubmit} className="p-5">
        {activeStep.description && (
          <p className="text-muted-foreground text-xs mb-4">{activeStep.description}</p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {activeStep.fields?.map((field) => {
            if (!isFieldVisible(field)) return null;

            const colSize = field.grid_columns || 6;
            const colClass =
              colSize >= 12
                ? 'md:col-span-12'
                : colSize >= 8
                ? 'md:col-span-8'
                : colSize <= 4
                ? 'md:col-span-4'
                : 'md:col-span-6';
            const fieldKey = field.field_key;
            const val = formData[fieldKey] ?? '';
            const hasErr = !!validationErrors[fieldKey];

            return (
              <div key={fieldKey} className={`col-span-1 ${colClass}`}>
                <label className="block text-xs font-semibold text-foreground mb-1.5">
                  {field.label}
                  {field.is_required && <span className="text-destructive ms-1">*</span>}
                  {field.default_unit && (
                    <span className="text-muted-foreground ms-1">({field.default_unit})</span>
                  )}
                </label>

                {/* Input Type Renderers */}
                {field.input_type === 'TEXT' && (
                  <input
                    type="text"
                    className={inputBaseClass(hasErr)}
                    placeholder={field.placeholder || ''}
                    value={val}
                    disabled={readOnly}
                    onChange={(e) => handleChange(fieldKey, e.target.value)}
                  />
                )}

                {field.input_type === 'NUMBER' && (
                  <input
                    type="number"
                    className={inputBaseClass(hasErr)}
                    placeholder={field.placeholder || ''}
                    value={val}
                    disabled={readOnly}
                    onChange={(e) => handleChange(fieldKey, e.target.value)}
                  />
                )}

                {field.input_type === 'DECIMAL' && (
                  <input
                    type="number"
                    step="any"
                    className={inputBaseClass(hasErr)}
                    placeholder={field.placeholder || ''}
                    value={val}
                    disabled={readOnly}
                    onChange={(e) => handleChange(fieldKey, e.target.value)}
                  />
                )}

                {field.input_type === 'PRICE_INPUT' && (
                  <div className="flex items-stretch">
                    <span className="inline-flex items-center px-3 rounded-s-xl border border-e-0 border-input bg-muted text-primary font-bold text-sm">
                      ₹
                    </span>
                    <input
                      type="number"
                      className={`w-full rounded-e-xl border bg-background px-3.5 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 ${
                        hasErr ? 'border-destructive' : 'border-input'
                      }`}
                      placeholder={field.placeholder || 'e.g. 5000000'}
                      value={val}
                      disabled={readOnly}
                      onChange={(e) => handleChange(fieldKey, e.target.value)}
                    />
                  </div>
                )}

                {field.input_type === 'AREA_INPUT' && (
                  <div className="flex gap-2">
                    <input
                      type="number"
                      step="any"
                      className={inputBaseClass(hasErr)}
                      placeholder={field.placeholder || 'e.g. 850'}
                      value={val}
                      disabled={readOnly}
                      onChange={(e) => handleChange(fieldKey, e.target.value)}
                    />
                    {field.supported_units && field.supported_units.length > 0 && (
                      <select
                        className="max-w-[140px] rounded-xl border border-input bg-background px-3 py-2 text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        value={formData[`${fieldKey}_unit`] || field.default_unit || field.supported_units[0]}
                        disabled={readOnly}
                        onChange={(e) => handleChange(`${fieldKey}_unit`, e.target.value)}
                      >
                        {field.supported_units.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                )}

                {(field.input_type === 'SELECT' || field.input_type === 'RADIO') && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {field.options?.map((opt) => {
                      const isSelected = String(val) === String(opt.key);
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          disabled={readOnly}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            isSelected
                              ? 'bg-primary text-primary-foreground shadow-sm font-semibold'
                              : 'border border-border bg-card text-foreground hover:bg-muted'
                          }`}
                          onClick={() => handleChange(fieldKey, opt.key)}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {field.input_type === 'MULTI_SELECT' && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {field.options?.map((opt) => {
                      const selectedArr = Array.isArray(val) ? val : [];
                      const isSelected = selectedArr.includes(opt.key);
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          disabled={readOnly}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            isSelected
                              ? 'bg-emerald-600 text-white shadow-sm font-semibold'
                              : 'border border-border bg-card text-foreground hover:bg-muted'
                          }`}
                          onClick={() => {
                            if (isSelected) {
                              handleChange(
                                fieldKey,
                                selectedArr.filter((k) => k !== opt.key)
                              );
                            } else {
                              handleChange(fieldKey, [...selectedArr, opt.key]);
                            }
                          }}
                        >
                          {isSelected && <span className="me-1">✓</span>}
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {field.input_type === 'SWITCH' && (
                  <label className="inline-flex items-center gap-2.5 pt-2 cursor-pointer">
                    <input
                      className="h-4 w-4 rounded border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      type="checkbox"
                      id={`switch_${fieldKey}`}
                      checked={Boolean(val)}
                      disabled={readOnly}
                      onChange={(e) => handleChange(fieldKey, e.target.checked)}
                    />
                    <span className="text-xs text-foreground">
                      {val ? 'Yes / Enabled' : 'No / Disabled'}
                    </span>
                  </label>
                )}

                {field.input_type === 'DATE' && (
                  <input
                    type="date"
                    className={inputBaseClass(hasErr)}
                    value={val}
                    disabled={readOnly}
                    onChange={(e) => handleChange(fieldKey, e.target.value)}
                  />
                )}

                {field.input_type === 'TEXTAREA' && (
                  <textarea
                    rows={3}
                    className={inputBaseClass(hasErr)}
                    placeholder={field.placeholder || ''}
                    value={val}
                    disabled={readOnly}
                    onChange={(e) => handleChange(fieldKey, e.target.value)}
                  />
                )}

                {/* Validation and Help Text */}
                {hasErr && <div className="text-destructive text-xs mt-1">{validationErrors[fieldKey]}</div>}
                {field.help_text && !hasErr && (
                  <div className="text-muted-foreground text-xs mt-1">
                    {field.help_text}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Wizard Footer Action Buttons */}
        <div className="flex justify-between items-center mt-6 pt-4 border-t border-border">
          {currentStepIndex > 0 ? (
            <button
              type="button"
              className="rounded-xl border border-border bg-card px-4 py-2 text-xs font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={handlePrev}
            >
              <span className="inline-block me-1 rtl:rotate-180">←</span> Previous
            </button>
          ) : (
            <div></div>
          )}

          {currentStepIndex < steps.length - 1 ? (
            <button
              type="button"
              className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={handleNext}
            >
              Continue to Step {currentStepIndex + 2} <span className="inline-block ms-1 rtl:rotate-180">→</span>
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting || readOnly}
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-5 py-2.5 text-xs font-bold text-white shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {isSubmitting ? (
                <span className="inline-flex items-center gap-2">
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                  Submitting...
                </span>
              ) : (
                <span>✓ Submit Listing</span>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default DynamicSchemaFormRenderer;
