import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

// ============================================
// CLAIM STATUS CONFIGURATION
// ============================================

const CLAIM_STATUS = {
  pending: {
    label: 'Pending Review',
    className: 'claim-status-pending',
    description: 'Your claim is waiting for review.',
  },

  approved: {
    label: 'Approved',
    className: 'claim-status-approved',
    description: 'Your claim has been approved.',
  },

  rejected: {
    label: 'Rejected',
    className: 'claim-status-rejected',
    description: 'Your claim has been rejected.',
  },
};

// ============================================
// FORMAT DATE
// ============================================

const formatDate = (date) => {
  if (!date) {
    return 'Not available';
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Not available';
  }

  return parsedDate.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

// ============================================
// CLAIM CARD COMPONENT
// ============================================

const ClaimCard = ({ claim, onCancelled }) => {
  const [cancelling, setCancelling] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showConfirmation, setShowConfirmation] =
    useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [error, setError] = useState('');

  // Safely retrieve populated item information
  const item =
    claim?.itemId &&
    typeof claim.itemId === 'object'
      ? claim.itemId
      : null;

  const status = CLAIM_STATUS[claim?.status] || {
    label: 'Unknown Status',
    className: 'claim-status-unknown',
    description: 'Claim status is unavailable.',
  };

  // ============================================
  // CANCEL CLAIM
  // ============================================

  const handleCancelClaim = async () => {
    if (
      !claim?._id ||
      claim.status !== 'pending' ||
      cancelling ||
      cancelled
    ) {
      return;
    }

    setCancelling(true);
    setError('');

    try {
      await api.delete(`/claims/${claim._id}`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to cancel your claim. Please try again.'
      );

      return;
    } finally {
      setCancelling(false);
    }

    setCancelled(true);
    setShowConfirmation(false);

    // Notify the dashboard after successful deletion
    if (typeof onCancelled === 'function') {
      onCancelled(claim._id);
    }
  };

  // ============================================
  // HANDLE MISSING CLAIM
  // ============================================

  if (!claim?._id) {
    return null;
  }

  // ============================================
  // HANDLE SUCCESSFUL CANCELLATION
  // ============================================

  if (cancelled) {
    return (
      <div
        className="alert alert-success"
        role="status"
      >
        Claim cancelled successfully.
      </div>
    );
  }

  // ============================================
  // RENDER CLAIM CARD
  // ============================================

  return (
    <article className="card claim-card">

      {/* Claim header */}

      <div className="claim-card-header">
        <div>
          <h3>
            {item?.title || 'Item unavailable'}
          </h3>

          <p className="claim-submitted-date">
            Submitted: {formatDate(claim.createdAt)}
          </p>
        </div>

        <span
          className={`claim-status-badge ${status.className}`}
        >
          {status.label}
        </span>
      </div>

      {/* Item information */}

      <div className="claim-card-item">

        {item?.imageUrl && !imageFailed ? (
          <img
            src={item.imageUrl}
            alt={item.title || 'Claimed item'}
            className="claim-card-image"
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="claim-card-image-placeholder">
            <span>No image available</span>
          </div>
        )}

        <div className="claim-card-item-info">

          {item ? (
            <>
              <p>
                <strong>Category:</strong>{' '}
                {item.category || 'Not available'}
              </p>

              <p>
                <strong>Location:</strong>{' '}
                {item.location || 'Not available'}
              </p>

              <p>
                <strong>Item Type:</strong>{' '}
                {item.type === 'found'
                  ? 'Found Item'
                  : item.type === 'lost'
                    ? 'Lost Item'
                    : 'Not available'}
              </p>

              <p>
                <strong>Item Date:</strong>{' '}
                {formatDate(item.date)}
              </p>
            </>
          ) : (
            <p>
              This item may have been removed or is
              no longer available.
            </p>
          )}

        </div>
      </div>

      {/* Current claim status */}

      <div className="claim-status-description">
        <p>{status.description}</p>
      </div>

      {/* Expandable claim details */}

      {showDetails && (
        <div
          id={`claim-details-${claim._id}`}
          className="claim-card-details"
        >
          <div className="claim-detail-section">
            <h4>Claim Reason</h4>

            <p>
              {claim.claimReason ||
                'No claim reason provided.'}
            </p>
          </div>

          <div className="claim-detail-section">
            <h4>Additional Evidence</h4>

            <p>
              {claim.evidenceDescription ||
                'No additional evidence provided.'}
            </p>
          </div>

          {/* Review information */}

          {['approved', 'rejected'].includes(
            claim.status
          ) && (
            <div className="claim-review-section">
              <h4>Review Information</h4>

              <p>
                <strong>Reviewed By:</strong>{' '}
                {claim.reviewedBy?.name ||
                  'Not available'}
              </p>

              <p>
                <strong>Reviewed On:</strong>{' '}
                {formatDate(claim.reviewedAt)}
              </p>

              <p>
                <strong>Review Notes:</strong>
              </p>

              <p>
                {claim.reviewNotes ||
                  'No review notes provided.'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* API error */}

      {error && (
        <div
          className="alert alert-error"
          role="alert"
        >
          {error}
        </div>
      )}

      {/* Cancellation confirmation */}

      {showConfirmation &&
        claim.status === 'pending' && (
          <div className="claim-cancel-confirmation">
            <h4>Cancel this claim?</h4>

            <p>
              Are you sure you want to cancel this
              claim? This action cannot be undone.
            </p>

            <div className="claim-card-actions">
              <button
                type="button"
                className="btn claim-danger-btn"
                onClick={handleCancelClaim}
                disabled={cancelling}
              >
                {cancelling
                  ? 'Cancelling...'
                  : 'Yes, Cancel Claim'}
              </button>

              <button
                type="button"
                className="btn claim-secondary-btn"
                onClick={() =>
                  setShowConfirmation(false)
                }
                disabled={cancelling}
              >
                Keep Claim
              </button>
            </div>
          </div>
        )}

      {/* Card action buttons */}

      <div className="claim-card-actions">

        <button
          type="button"
          className="btn claim-secondary-btn"
          onClick={() =>
            setShowDetails((previous) => !previous)
          }
          aria-expanded={showDetails}
          aria-controls={
            showDetails
              ? `claim-details-${claim._id}`
              : undefined
          }
        >
          {showDetails
            ? 'Hide Details'
            : 'View Details'}
        </button>

        {item?._id && (
          <Link
            to={`/items/${item._id}`}
            className="btn claim-secondary-btn"
          >
            View Item
          </Link>
        )}

        {claim.status === 'pending' &&
          !showConfirmation && (
            <button
              type="button"
              className="btn claim-danger-btn"
              onClick={() => {
                setError('');
                setShowConfirmation(true);
              }}
              disabled={cancelling}
            >
              Cancel Claim
            </button>
          )}

      </div>
    </article>
  );
};

export default ClaimCard;
