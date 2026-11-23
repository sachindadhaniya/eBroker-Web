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
      <div className="p-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading Form...</span>
        </div>
        <p className="mt-2 text-muted small">Loading dynamic form schema...</p>
      </div>
    );
  }

  if (error || !schema) {
    return (
      <div className="alert alert-danger p-4 rounded-3 text-center">
        <i className="bi bi-exclamation-triangle-fill fs-3 d-block mb-2"></i>
        <h6>{error || 'Form schema could not be loaded.'}</h6>
      </div>
    );
  }

  const steps = schema.steps || [];
  const activeStep = steps[currentStepIndex] || { fields: [] };

  return (
    <div className="dynamic-schema-form-container card shadow-sm border-0 rounded-4 overflow-hidden">
      {/* Wizard Header Progress Bar */}
      {steps.length > 1 && (
        <div className="card-header bg-light border-0 p-3 p-md-4">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="small text-uppercase fw-bold text-primary">
              Step {currentStepIndex + 1} of {steps.length}: {activeStep.title}
            </span>
            <span className="badge bg-primary rounded-pill">
              {Math.round(((currentStepIndex + 1) / steps.length) * 100)}%
            </span>
          </div>
          <div className="progress" style={{ height: '6px' }}>
            <div
              className="progress-bar bg-primary"
              role="progressbar"
              style={{ width: `${((currentStepIndex + 1) / steps.length) * 100}%` }}
            ></div>
          </div>

          {/* Step Navigation Pills */}
          <div className="d-flex flex-wrap gap-2 mt-3">
            {steps.map((st, idx) => (
              <button
                key={st.step_key}
                type="button"
                className={`btn btn-sm rounded-pill px-3 py-1 ${
                  idx === currentStepIndex
                    ? 'btn-primary shadow-sm'
                    : idx < currentStepIndex
                    ? 'btn-outline-primary'
                    : 'btn-outline-secondary opacity-50'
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
      <form onSubmit={handleSubmit} className="card-body p-4">
        {activeStep.description && (
          <p className="text-muted small mb-4">{activeStep.description}</p>
        )}

        <div className="row g-3">
          {activeStep.fields?.map((field) => {
            if (!isFieldVisible(field)) return null;

            const colSize = field.grid_columns || 6;
            const fieldKey = field.field_key;
            const val = formData[fieldKey] ?? '';
            const hasErr = !!validationErrors[fieldKey];

            return (
              <div key={fieldKey} className={`col-md-${colSize} col-12`}>
                <label className="form-label fw-semibold small mb-1">
                  {field.label}
                  {field.is_required && <span className="text-danger ms-1">*</span>}
                  {field.default_unit && (
                    <span className="text-muted ms-1">({field.default_unit})</span>
                  )}
                </label>

                {/* Input Type Renderers */}
                {field.input_type === 'TEXT' && (
                  <input
                    type="text"
                    className={`form-control ${hasErr ? 'is-invalid' : ''}`}
                    placeholder={field.placeholder || ''}
                    value={val}
                    disabled={readOnly}
                    onChange={(e) => handleChange(fieldKey, e.target.value)}
                  />
                )}

                {field.input_type === 'NUMBER' && (
                  <input
                    type="number"
                    className={`form-control ${hasErr ? 'is-invalid' : ''}`}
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
                    className={`form-control ${hasErr ? 'is-invalid' : ''}`}
                    placeholder={field.placeholder || ''}
                    value={val}
                    disabled={readOnly}
                    onChange={(e) => handleChange(fieldKey, e.target.value)}
                  />
                )}

                {field.input_type === 'PRICE_INPUT' && (
                  <div className="input-group">
                    <span className="input-group-text bg-light text-primary fw-bold">₹</span>
                    <input
                      type="number"
                      className={`form-control ${hasErr ? 'is-invalid' : ''}`}
                      placeholder={field.placeholder || 'e.g. 5000000'}
                      value={val}
                      disabled={readOnly}
                      onChange={(e) => handleChange(fieldKey, e.target.value)}
                    />
                  </div>
                )}

                {field.input_type === 'AREA_INPUT' && (
                  <div className="input-group">
                    <input
                      type="number"
                      step="any"
                      className={`form-control ${hasErr ? 'is-invalid' : ''}`}
                      placeholder={field.placeholder || 'e.g. 850'}
                      value={val}
                      disabled={readOnly}
                      onChange={(e) => handleChange(fieldKey, e.target.value)}
                    />
                    {field.supported_units && field.supported_units.length > 0 && (
                      <select
                        className="form-select bg-light text-dark fw-semibold"
                        style={{ maxWidth: '140px' }}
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
                  <div className="d-flex flex-wrap gap-2 pt-1">
                    {field.options?.map((opt) => {
                      const isSelected = String(val) === String(opt.key);
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          disabled={readOnly}
                          className={`btn btn-sm rounded-pill px-3 py-1_5 ${
                            isSelected
                              ? 'btn-primary text-white shadow-sm fw-semibold'
                              : 'btn-outline-secondary'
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
                  <div className="d-flex flex-wrap gap-2 pt-1">
                    {field.options?.map((opt) => {
                      const selectedArr = Array.isArray(val) ? val : [];
                      const isSelected = selectedArr.includes(opt.key);
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          disabled={readOnly}
                          className={`btn btn-sm rounded-pill px-3 py-1_5 ${
                            isSelected
                              ? 'btn-success text-white shadow-sm fw-semibold'
                              : 'btn-outline-secondary'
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
                          {isSelected && <i className="bi bi-check me-1"></i>}
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {field.input_type === 'SWITCH' && (
                  <div className="form-check form-switch pt-2">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id={`switch_${fieldKey}`}
                      checked={Boolean(val)}
                      disabled={readOnly}
                      onChange={(e) => handleChange(fieldKey, e.target.checked)}
                    />
                    <label className="form-check-label small" htmlFor={`switch_${fieldKey}`}>
                      {val ? 'Yes / Enabled' : 'No / Disabled'}
                    </label>
                  </div>
                )}

                {field.input_type === 'DATE' && (
                  <input
                    type="date"
                    className={`form-control ${hasErr ? 'is-invalid' : ''}`}
                    value={val}
                    disabled={readOnly}
                    onChange={(e) => handleChange(fieldKey, e.target.value)}
                  />
                )}

                {field.input_type === 'TEXTAREA' && (
                  <textarea
                    rows={3}
                    className={`form-control ${hasErr ? 'is-invalid' : ''}`}
                    placeholder={field.placeholder || ''}
                    value={val}
                    disabled={readOnly}
                    onChange={(e) => handleChange(fieldKey, e.target.value)}
                  />
                )}

                {/* Validation and Help Text */}
                {hasErr && <div className="text-danger small mt-1">{validationErrors[fieldKey]}</div>}
                {field.help_text && !hasErr && (
                  <div className="text-muted small mt-1" style={{ fontSize: '0.75rem' }}>
                    {field.help_text}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Wizard Footer Action Buttons */}
        <div className="d-flex justify-content-between align-items-center mt-5 pt-3 border-top">
          {currentStepIndex > 0 ? (
            <button
              type="button"
              className="btn btn-outline-secondary rounded-pill px-4"
              onClick={handlePrev}
            >
              <i className="bi bi-arrow-left me-1"></i> Previous
            </button>
          ) : (
            <div></div>
          )}

          {currentStepIndex < steps.length - 1 ? (
            <button
              type="button"
              className="btn btn-primary rounded-pill px-4 shadow-sm"
              onClick={handleNext}
            >
              Continue to Step {currentStepIndex + 2} <i className="bi bi-arrow-right ms-1"></i>
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting || readOnly}
              className="btn btn-success rounded-pill px-5 shadow-sm fw-bold"
            >
              {isSubmitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Submitting...
                </>
              ) : (
                <>
                  <i className="bi bi-check-circle-fill me-1"></i> Submit Listing
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default DynamicSchemaFormRenderer;
