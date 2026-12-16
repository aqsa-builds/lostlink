import { useState } from 'react';
import api from '../services/api';

const ClaimForm = ({
  item,
  onSuccess,
  onCancel,
}) => {
  const [claimReason, setClaimReason] = useState('');
  const [evidenceDescription, setEvidenceDescription] =
    useState('');

  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // ============================================
  // VALIDATE FORM
  // ============================================

  const validateForm = () => {
    const newErrors = {};

    if (!claimReason.trim()) {
      newErrors.claimReason =
        'Please explain why this item belongs to you';
    } else if (claimReason.trim().length < 10) {
      newErrors.claimReason =
        'Claim reason must be at least 10 characters';
    } else if (claimReason.trim().length > 1000) {
      newErrors.claimReason =
        'Claim reason cannot exceed 1000 characters';
    }

    if (evidenceDescription.trim().length > 2000) {
      newErrors.evidenceDescription =
        'Evidence cannot exceed 2000 characters';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // ============================================
  // HANDLE CLAIM REASON CHANGE
  // ============================================

  const handleReasonChange = (event) => {
    setClaimReason(event.target.value);

    setErrors((previousErrors) => ({
      ...previousErrors,
      claimReason: '',
    }));

    setError('');
  };

  // ============================================
  // HANDLE EVIDENCE CHANGE
  // ============================================

  const handleEvidenceChange = (event) => {
    setEvidenceDescription(event.target.value);

    setErrors((previousErrors) => ({
      ...previousErrors,
      evidenceDescription: '',
    }));

    setError('');
  };

  // ============================================
  // SUBMIT CLAIM
  // ============================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading || submitted) {
      return;
    }

    setError('');
    setSuccess('');

    if (!item?._id) {
      setError('A valid item is required');
      return;
    }

    if (item.type !== 'found') {
      setError('Only found items can be claimed');
      return;
    }

    if (
      ['verified', 'returned'].includes(item.status)
    ) {
      setError(
        'This item is no longer available for claiming'
      );
      return;
    }

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    let createdClaim;

    try {
      const response = await api.post('/claims', {
        itemId: item._id,
        claimReason: claimReason.trim(),
        evidenceDescription:
          evidenceDescription.trim(),
      });

      createdClaim = response.data.claim;

      setSuccess(
        response.data.message ||
          'Your claim has been submitted successfully'
      );

      setSubmitted(true);
      setClaimReason('');
      setEvidenceDescription('');
      setErrors({});
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to submit your claim. Please try again.'
      );

      return;
    } finally {
      setLoading(false);
    }

    if (typeof onSuccess === 'function') {
      onSuccess(createdClaim);
    }
  };

  // ============================================
  // CHECK ITEM AVAILABILITY
  // ============================================

  if (!item?._id) {
    return (
      <div className="alert alert-error">
        No item has been selected for claiming.
      </div>
    );
  }

  if (item.type !== 'found') {
    return (
      <div className="alert alert-error">
        Only found items can be claimed.
      </div>
    );
  }

  if (
    ['verified', 'returned'].includes(item.status)
  ) {
    return (
      <div className="alert alert-error">
        This item is no longer available for claiming.
      </div>
    );
  }

  // ============================================
  // RENDER CLAIM FORM
  // ============================================

  return (
    <div className="card claim-form">
      <div className="claim-form-header">
        <h2>Submit a Claim</h2>

        <p>
          Provide information that helps verify your
          ownership of this item.
        </p>
      </div>

      {/* Selected item information */}

      <div className="claim-item-summary">
        <h3>Selected Item</h3>

        {item.imageUrl && (
          <img
            src={item.imageUrl}
            alt={item.title}
            className="claim-item-image"
          />
        )}

        <p>
          <strong>Item:</strong> {item.title}
        </p>

        <p>
          <strong>Category:</strong> {item.category}
        </p>

        <p>
          <strong>Location:</strong> {item.location}
        </p>
      </div>

      {/* API error message */}

      {error && (
        <div
          className="alert alert-error"
          role="alert"
        >
          {error}
        </div>
      )}

      {/* Success message */}

      {success && (
        <div
          className="alert alert-success"
          role="status"
        >
          <strong>{success}</strong>

          <p>
            Your claim is pending review. You can track
            its status from your dashboard.
          </p>
        </div>
      )}

      {!submitted && (
        <form onSubmit={handleSubmit} noValidate>
          {/* Claim reason */}

          <div className="form-group">
            <label htmlFor="claimReason">
              Why does this item belong to you? *
            </label>

            <textarea
              id="claimReason"
              name="claimReason"
              className="input claim-textarea"
              value={claimReason}
              onChange={handleReasonChange}
              placeholder="Describe the item and explain why you believe it belongs to you..."
              rows={5}
              maxLength={1000}
              disabled={loading}
              required
              aria-invalid={Boolean(errors.claimReason)}
              aria-describedby="claimReasonHelp"
            />

            <small
              id="claimReasonHelp"
              className="claim-character-count"
            >
              {claimReason.length}/1000 characters
              {' · '}Minimum 10 characters
            </small>

            {errors.claimReason && (
              <p className="error-text" role="alert">
                {errors.claimReason}
              </p>
            )}
          </div>

          {/* Additional evidence */}

          <div className="form-group">
            <label htmlFor="evidenceDescription">
              Additional Evidence (Optional)
            </label>

            <textarea
              id="evidenceDescription"
              name="evidenceDescription"
              className="input claim-textarea"
              value={evidenceDescription}
              onChange={handleEvidenceChange}
              placeholder="Mention identifying marks, accessories, purchase details or other information that supports your claim..."
              rows={5}
              maxLength={2000}
              disabled={loading}
              aria-invalid={Boolean(
                errors.evidenceDescription
              )}
              aria-describedby="claimEvidenceHelp"
            />

            <small
              id="claimEvidenceHelp"
              className="claim-character-count"
            >
              {evidenceDescription.length}/2000 characters
            </small>

            {errors.evidenceDescription && (
              <p className="error-text" role="alert">
                {errors.evidenceDescription}
              </p>
            )}
          </div>

          {/* Ownership information */}

          <div className="claim-information">
            <p>
              <strong>Please note:</strong> Submitting
              a claim does not guarantee ownership.
              Your claim will be reviewed before
              approval.
            </p>

            <p>
              Do not include passwords, complete
              identification numbers or other
              unnecessary sensitive information.
            </p>
          </div>

          {/* Form buttons */}

          <div className="claim-form-actions">
            <button
              type="submit"
              className="btn"
              disabled={loading}
            >
              {loading
                ? 'Submitting Claim...'
                : 'Submit Claim'}
            </button>

            {typeof onCancel === 'function' && (
              <button
                type="button"
                className="btn claim-cancel-btn"
                onClick={onCancel}
                disabled={loading}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {submitted &&
        typeof onCancel === 'function' && (
          <button
            type="button"
            className="btn"
            onClick={onCancel}
          >
            Close
          </button>
        )}
    </div>
  );
};

export default ClaimForm;
