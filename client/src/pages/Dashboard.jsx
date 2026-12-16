import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';
import api from '../services/api';

import ClaimCard from '../components/ClaimCard';
import MatchSuggestions from '../components/MatchSuggestions';


// ============================================
// DASHBOARD CONFIGURATION
// ============================================

const DASHBOARD_TABS = [
  { value: 'overview', label: 'Overview' },
  { value: 'reports', label: 'My Reports' },
  { value: 'claims', label: 'My Claims' },
  { value: 'matches', label: 'My Matches' },
];

const CLAIM_FILTERS = [
  { value: 'all', label: 'All Claims' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const REPORT_FILTERS = [
  { value: 'all', label: 'All Reports' },
  { value: 'lost', label: 'Lost Items' },
  { value: 'found', label: 'Found Items' },
];

const ITEM_STATUS_LABELS = {
  reported: 'Reported',
  matched: 'Matched',
  claim_submitted: 'Claim Submitted',
  verified: 'Verified',
  returned: 'Returned',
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
// API ERROR MESSAGE
// ============================================

const getErrorMessage = (error, fallback) => {
  return error?.response?.data?.message || fallback;
};


// ============================================
// DASHBOARD STATISTICS CARD
// ============================================

const StatCard = ({
  label,
  value,
  variant = 'default',
  onClick,
}) => {
  return (
    <button
      type="button"
      className={`card dashboard-stat-card dashboard-stat-${variant}`}
      onClick={onClick}
    >
      <span className="dashboard-stat-label">
        {label}
      </span>

      <strong className="dashboard-stat-value">
        {value}
      </strong>
    </button>
  );
};


// ============================================
// PERSONAL REPORT CARD
// ============================================

const ReportCard = ({ item }) => {
  const [imageFailed, setImageFailed] =
    useState(false);

  if (!item?._id) {
    return null;
  }

  return (
    <article className="card dashboard-report-card">

      {item.imageUrl && !imageFailed ? (
        <img
          src={item.imageUrl}
          alt={item.title}
          className="dashboard-report-image"
          loading="lazy"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="dashboard-report-placeholder">
          No image available
        </div>
      )}

      <div className="dashboard-report-content">

        <div className="dashboard-report-header">
          <h3>{item.title}</h3>

          <span
            className={`dashboard-report-type dashboard-type-${item.type}`}
          >
            {item.type === 'lost'
              ? 'Lost Item'
              : 'Found Item'}
          </span>
        </div>

        <p>
          <strong>Category:</strong>{' '}
          {item.category || 'Not available'}
        </p>

        <p>
          <strong>Location:</strong>{' '}
          {item.location || 'Not available'}
        </p>

        <p>
          <strong>Item Date:</strong>{' '}
          {formatDate(item.date)}
        </p>

        <p>
          <strong>Status:</strong>{' '}
          <span
            className={`dashboard-item-status dashboard-status-${item.status}`}
          >
            {ITEM_STATUS_LABELS[item.status] ||
              'Unknown'}
          </span>
        </p>

        {item.description && (
          <p className="dashboard-report-description">
            {item.description.length > 120
              ? `${item.description.slice(0, 120)}...`
              : item.description}
          </p>
        )}

        <Link
          to={`/items/${item._id}`}
          className="btn"
        >
          View Item
        </Link>

      </div>
    </article>
  );
};


// ============================================
// EMPTY STATE COMPONENT
// ============================================

const EmptyState = ({
  title,
  description,
  link,
  linkLabel,
}) => {
  return (
    <div className="card dashboard-empty-state">

      <h3>{title}</h3>

      <p>{description}</p>

      {link && linkLabel && (
        <Link to={link} className="btn">
          {linkLabel}
        </Link>
      )}

    </div>
  );
};


// ============================================
// MAIN DASHBOARD CONTENT
//
// This component is isolated by user ID.
// When the authenticated user changes,
// all dashboard state is automatically reset.
// ============================================

const DashboardContent = ({ user, userId }) => {

  const [activeTab, setActiveTab] =
    useState('overview');

  const [claimFilter, setClaimFilter] =
    useState('all');

  const [reportFilter, setReportFilter] =
    useState('all');

  const [claims, setClaims] = useState([]);

  const [reports, setReports] = useState([]);

  const [matchData, setMatchData] = useState({
    totalItems: 0,
    itemsWithMatches: 0,
    totalMatches: 0,
    results: [],
  });

  const [errors, setErrors] = useState({
    claims: '',
    reports: '',
    matches: '',
  });

  const [loading, setLoading] = useState(true);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [success, setSuccess] = useState('');


  // ============================================
  // FETCH DASHBOARD DATA
  // ============================================

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const fetchDashboardData = async () => {

      setLoading(true);

      setErrors({
        claims: '',
        reports: '',
        matches: '',
      });

      try {

        const [
          claimsResponse,
          reportsResponse,
          matchesResponse,
        ] = await Promise.allSettled([

          api.get('/claims', {
            signal: controller.signal,
          }),

          api.get('/items/mine', {
            signal: controller.signal,
          }),

          api.get('/matches/mine', {
            signal: controller.signal,
          }),

        ]);

        // Ignore responses from cancelled requests.
        // This prevents an old dashboard request
        // from updating an unmounted component.

        if (controller.signal.aborted) {
          return;
        }

        const newErrors = {
          claims: '',
          reports: '',
          matches: '',
        };


        // Handle personal claims

        if (claimsResponse.status === 'fulfilled') {

          const data = claimsResponse.value.data;

          if (Array.isArray(data)) {
            setClaims(data);
          } else {
            newErrors.claims =
              'Unexpected claim response format';
          }

        } else {

          newErrors.claims = getErrorMessage(
            claimsResponse.reason,
            'Unable to load your claims'
          );

        }


        // Handle personal item reports

        if (reportsResponse.status === 'fulfilled') {

          const data = reportsResponse.value.data;

          if (Array.isArray(data)) {
            setReports(data);
          } else {
            newErrors.reports =
              'Unexpected report response format';
          }

        } else {

          newErrors.reports = getErrorMessage(
            reportsResponse.reason,
            'Unable to load your item reports'
          );

        }


        // Handle matching suggestions

        if (matchesResponse.status === 'fulfilled') {

          const data = matchesResponse.value.data;

          if (Array.isArray(data?.results)) {

            setMatchData({
              totalItems: data.totalItems || 0,
              itemsWithMatches:
                data.itemsWithMatches || 0,
              totalMatches: data.totalMatches || 0,
              results: data.results,
            });

          } else {

            newErrors.matches =
              'Unexpected matching response format';

          }

        } else {

          newErrors.matches = getErrorMessage(
            matchesResponse.reason,
            'Unable to load matching suggestions'
          );

        }

        setErrors(newErrors);

      } catch (error) {

        if (!controller.signal.aborted) {

          const message = getErrorMessage(
            error,
            'Unable to load dashboard data'
          );

          setErrors({
            claims: message,
            reports: message,
            matches: message,
          });

        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }
    };

    fetchDashboardData();

    // Cancel outstanding requests when the
    // component unmounts or refreshes.

    return () => {
      controller.abort();
    };

  }, [userId, refreshKey]);


  // ============================================
  // CALCULATE CLAIM STATISTICS
  // ============================================

  const claimStats = useMemo(() => {
    return {

      total: claims.length,

      pending: claims.filter(
        (claim) => claim.status === 'pending'
      ).length,

      approved: claims.filter(
        (claim) => claim.status === 'approved'
      ).length,

      rejected: claims.filter(
        (claim) => claim.status === 'rejected'
      ).length,

    };
  }, [claims]);


  // ============================================
  // CALCULATE REPORT STATISTICS
  // ============================================

  const reportStats = useMemo(() => {
    return {

      total: reports.length,

      lost: reports.filter(
        (item) => item.type === 'lost'
      ).length,

      found: reports.filter(
        (item) => item.type === 'found'
      ).length,

      returned: reports.filter(
        (item) => item.status === 'returned'
      ).length,

    };
  }, [reports]);


  // ============================================
  // FILTER CLAIMS
  // ============================================

  const filteredClaims = useMemo(() => {

    if (claimFilter === 'all') {
      return claims;
    }

    return claims.filter(
      (claim) => claim.status === claimFilter
    );

  }, [claims, claimFilter]);


  // ============================================
  // FILTER REPORTS
  // ============================================

  const filteredReports = useMemo(() => {

    if (reportFilter === 'all') {
      return reports;
    }

    return reports.filter(
      (item) => item.type === reportFilter
    );

  }, [reports, reportFilter]);


  // ============================================
  // FILTER REPORTS WITH MATCHES
  // ============================================

  const reportsWithMatches = useMemo(() => {

    return matchData.results.filter(
      (result) =>
        result?.sourceItem?._id &&
        Array.isArray(result.matches) &&
        result.matches.length > 0
    );

  }, [matchData.results]);


  // ============================================
  // REFRESH DASHBOARD
  // ============================================

  const handleRefresh = () => {

    setSuccess('');

    setRefreshKey(
      (previousKey) => previousKey + 1
    );

  };


  // ============================================
  // HANDLE CLAIM CANCELLATION
  // ============================================

  const handleClaimCancelled = (claimId) => {

    setClaims((previousClaims) =>
      previousClaims.filter(
        (claim) => claim._id !== claimId
      )
    );

    setSuccess(
      'Your claim has been cancelled successfully.'
    );

  };


  // ============================================
  // NAVIGATE TO CLAIMS
  // ============================================

  const openClaims = (filter = 'all') => {

    setClaimFilter(filter);

    setActiveTab('claims');

  };


  // ============================================
  // NAVIGATE TO REPORTS
  // ============================================

  const openReports = (filter = 'all') => {

    setReportFilter(filter);

    setActiveTab('reports');

  };


  // ============================================
  // RENDER ERROR MESSAGE
  // ============================================

  const renderError = (message) => {

    return (
      <div className="alert alert-error" role="alert">

        <p>{message}</p>

        <button
          type="button"
          className="btn dashboard-secondary-btn"
          onClick={handleRefresh}
          disabled={loading}
        >
          Try Again
        </button>

      </div>
    );

  };


  // ============================================
  // DASHBOARD USER INTERFACE
  // ============================================

  return (
    <main className="container user-dashboard">

      {/* ====================================
          WELCOME HEADER
          ==================================== */}

      <div className="dashboard-header">

        <div>

          <p className="dashboard-welcome-label">
            Your LostLink Account
          </p>

          <h1>
            Welcome, {user?.name || 'User'}!
          </h1>

          <p>
            Manage your reports, track your claims
            and discover potential matches.
          </p>

        </div>

        <button
          type="button"
          className="btn dashboard-refresh-btn"
          onClick={handleRefresh}
          disabled={loading}
        >
          {loading
            ? 'Refreshing...'
            : 'Refresh Dashboard'}
        </button>

      </div>


      {/* ====================================
          QUICK ACTIONS
          ==================================== */}

      <div className="dashboard-quick-actions">

        <Link to="/report" className="btn">
          Report an Item
        </Link>

        <Link
          to="/browse"
          className="btn dashboard-secondary-btn"
        >
          Browse Items
        </Link>

        <Link
          to="/profile"
          className="btn dashboard-secondary-btn"
        >
          My Profile
        </Link>

      </div>


      {/* ====================================
          SUCCESS MESSAGE
          ==================================== */}

      {success && (
        <div
          className="alert alert-success"
          role="status"
        >

          <span>{success}</span>

          <button
            type="button"
            className="dashboard-dismiss-btn"
            onClick={() => setSuccess('')}
            aria-label="Dismiss success message"
          >
            &times;
          </button>

        </div>
      )}


      {/* ====================================
          DASHBOARD NAVIGATION
          ==================================== */}

      <nav
        className="dashboard-tabs"
        aria-label="Dashboard sections"
      >

        {DASHBOARD_TABS.map((tab) => (

          <button
            key={tab.value}
            type="button"
            className={`dashboard-tab ${
              activeTab === tab.value
                ? 'dashboard-tab-active'
                : ''
            }`}
            onClick={() => setActiveTab(tab.value)}
            aria-pressed={activeTab === tab.value}
          >
            {tab.label}
          </button>

        ))}

      </nav>


      {/* ====================================
          LOADING STATE
          ==================================== */}

      {loading ? (

        <div
          className="card dashboard-loading"
          role="status"
        >

          <div
            className="dashboard-spinner"
            aria-hidden="true"
          />

          <h3>Loading Dashboard</h3>

          <p>
            Please wait while we retrieve your
            reports, claims and matching suggestions.
          </p>

        </div>

      ) : (

        <>

          {/* ====================================
              OVERVIEW SECTION
              ==================================== */}

          {activeTab === 'overview' && (

            <section className="dashboard-overview">


              {/* Claim statistics */}

              <h2>Claim Overview</h2>

              {errors.claims ? (

                renderError(errors.claims)

              ) : (

                <div className="dashboard-stats-grid">

                  <StatCard
                    label="Total Claims"
                    value={claimStats.total}
                    variant="total"
                    onClick={() => openClaims('all')}
                  />

                  <StatCard
                    label="Pending Claims"
                    value={claimStats.pending}
                    variant="pending"
                    onClick={() => openClaims('pending')}
                  />

                  <StatCard
                    label="Approved Claims"
                    value={claimStats.approved}
                    variant="approved"
                    onClick={() => openClaims('approved')}
                  />

                  <StatCard
                    label="Rejected Claims"
                    value={claimStats.rejected}
                    variant="rejected"
                    onClick={() => openClaims('rejected')}
                  />

                </div>

              )}


              {/* Report statistics */}

              <h2>Report Overview</h2>

              {errors.reports ? (

                renderError(errors.reports)

              ) : (

                <div className="dashboard-stats-grid">

                  <StatCard
                    label="Total Reports"
                    value={reportStats.total}
                    variant="total"
                    onClick={() => openReports('all')}
                  />

                  <StatCard
                    label="Lost Items"
                    value={reportStats.lost}
                    variant="lost"
                    onClick={() => openReports('lost')}
                  />

                  <StatCard
                    label="Found Items"
                    value={reportStats.found}
                    variant="found"
                    onClick={() => openReports('found')}
                  />

                </div>

              )}


              {/* Matching statistics */}

              <h2>Matching Overview</h2>

              {errors.matches ? (

                renderError(errors.matches)

              ) : (

                <div className="dashboard-stats-grid">

                  <StatCard
                    label="Potential Matches"
                    value={matchData.totalMatches}
                    variant="matches"
                    onClick={() => setActiveTab('matches')}
                  />

                  <StatCard
                    label="Reports With Matches"
                    value={matchData.itemsWithMatches}
                    variant="matches"
                    onClick={() => setActiveTab('matches')}
                  />

                </div>

              )}


              {/* Recent claims */}

              <div className="dashboard-section-header">

                <h2>Recent Claims</h2>

                <button
                  type="button"
                  className="btn dashboard-secondary-btn"
                  onClick={() => openClaims('all')}
                >
                  View All Claims
                </button>

              </div>

              {errors.claims ? (

                renderError(errors.claims)

              ) : claims.length === 0 ? (

                <EmptyState
                  title="No Claims Yet"
                  description="You have not submitted any ownership claims."
                  link="/browse"
                  linkLabel="Browse Found Items"
                />

              ) : (

                <div className="dashboard-claims-grid">

                  {claims.slice(0, 3).map((claim) => (

                    <ClaimCard
                      key={claim._id}
                      claim={claim}
                      onCancelled={handleClaimCancelled}
                    />

                  ))}

                </div>

              )}


              {/* Recent reports */}

              <div className="dashboard-section-header">

                <h2>Recent Reports</h2>

                <button
                  type="button"
                  className="btn dashboard-secondary-btn"
                  onClick={() => openReports('all')}
                >
                  View All Reports
                </button>

              </div>

              {errors.reports ? (

                renderError(errors.reports)

              ) : reports.length === 0 ? (

                <EmptyState
                  title="No Reports Yet"
                  description="Your reported lost and found items will appear here once submitted."
                  link="/report"
                  linkLabel="Report an Item"
                />

              ) : (

                <div className="dashboard-reports-grid">

                  {reports.slice(0, 3).map((item) => (

                    <ReportCard
                      key={item._id}
                      item={item}
                    />

                  ))}

                </div>

              )}

            </section>

          )}


          {/* ====================================
              MY REPORTS SECTION
              ==================================== */}

          {activeTab === 'reports' && (

            <section className="dashboard-reports">

              <div className="dashboard-section-header">

                <div>

                  <h2>My Reports</h2>

                  <p>
                    View and track your reported
                    lost and found items.
                  </p>

                </div>

                <Link to="/report" className="btn">
                  New Report
                </Link>

              </div>


              {/* Report filters */}

              <div className="dashboard-filters">

                {REPORT_FILTERS.map((filter) => (

                  <button
                    key={filter.value}
                    type="button"
                    className={`dashboard-filter ${
                      reportFilter === filter.value
                        ? 'dashboard-filter-active'
                        : ''
                    }`}
                    onClick={() =>
                      setReportFilter(filter.value)
                    }
                    aria-pressed={
                      reportFilter === filter.value
                    }
                  >
                    {filter.label}
                  </button>

                ))}

              </div>


              {/* Report results */}

              {errors.reports ? (

                renderError(errors.reports)

              ) : filteredReports.length === 0 ? (

                <EmptyState
                  title="No Reports Found"
                  description="There are no reports matching the selected filter."
                  link="/report"
                  linkLabel="Report an Item"
                />

              ) : (

                <>

                  <p className="dashboard-result-count">
                    Showing {filteredReports.length}{' '}
                    of {reports.length} reports
                  </p>

                  <div className="dashboard-reports-grid">

                    {filteredReports.map((item) => (

                      <ReportCard
                        key={item._id}
                        item={item}
                      />

                    ))}

                  </div>

                </>

              )}

            </section>

          )}


          {/* ====================================
              MY CLAIMS SECTION
              ==================================== */}

          {activeTab === 'claims' && (

            <section className="dashboard-claims">

              <div className="dashboard-section-header">

                <div>

                  <h2>My Claims</h2>

                  <p>
                    Track your ownership claims
                    and review their current status.
                  </p>

                </div>

                <Link to="/browse" className="btn">
                  Browse Items
                </Link>

              </div>


              {/* Claim filters */}

              <div className="dashboard-filters">

                {CLAIM_FILTERS.map((filter) => (

                  <button
                    key={filter.value}
                    type="button"
                    className={`dashboard-filter ${
                      claimFilter === filter.value
                        ? 'dashboard-filter-active'
                        : ''
                    }`}
                    onClick={() =>
                      setClaimFilter(filter.value)
                    }
                    aria-pressed={
                      claimFilter === filter.value
                    }
                  >
                    {filter.label}
                  </button>

                ))}

              </div>


              {/* Claim results */}

              {errors.claims ? (

                renderError(errors.claims)

              ) : filteredClaims.length === 0 ? (

                <EmptyState
                  title="No Claims Found"
                  description="There are no claims matching the selected filter."
                  link="/browse"
                  linkLabel="Browse Found Items"
                />

              ) : (

                <>

                  <p className="dashboard-result-count">
                    Showing {filteredClaims.length}{' '}
                    of {claims.length} claims
                  </p>

                  <div className="dashboard-claims-grid">

                    {filteredClaims.map((claim) => (

                      <ClaimCard
                        key={claim._id}
                        claim={claim}
                        onCancelled={handleClaimCancelled}
                      />

                    ))}

                  </div>

                </>

              )}

            </section>

          )}


          {/* ====================================
              MY MATCHES SECTION
              ==================================== */}

          {activeTab === 'matches' && (

            <section className="dashboard-matches">

              <div className="dashboard-section-header">

                <div>

                  <h2>My Matches</h2>

                  <p>
                    Discover potential matches for
                    your reported lost and found items.
                  </p>

                </div>

              </div>

              {errors.matches ? (

                renderError(errors.matches)

              ) : (

                <>

                  {/* Matching statistics */}

                  <div className="dashboard-match-summary card">

                    <div>

                      <strong>
                        {matchData.totalItems}
                      </strong>

                      <span>Active Reports</span>

                    </div>

                    <div>

                      <strong>
                        {matchData.itemsWithMatches}
                      </strong>

                      <span>Reports With Matches</span>

                    </div>

                    <div>

                      <strong>
                        {matchData.totalMatches}
                      </strong>

                      <span>Potential Matches</span>

                    </div>

                  </div>


                  {/* Matching results */}

                  {matchData.totalItems === 0 ? (

                    <EmptyState
                      title="No Active Reports"
                      description="Report a lost or found item to receive automatic matching suggestions."
                      link="/report"
                      linkLabel="Report an Item"
                    />

                  ) : reportsWithMatches.length === 0 ? (

                    <EmptyState
                      title="No Potential Matches Yet"
                      description="No sufficiently similar items have been reported. Check again later."
                      link="/browse"
                      linkLabel="Browse Items"
                    />

                  ) : (

                    <div className="dashboard-match-groups">

                      {reportsWithMatches.map(
                        (result) => (

                          <div
                            key={result.sourceItem._id}
                            className="dashboard-match-group"
                          >

                            {/* User's original report */}

                            <div className="card dashboard-source-item">

                              <p>Your Report</p>

                              <h3>
                                {result.sourceItem.title}
                              </h3>

                              <p>
                                {result.sourceItem.type === 'lost'
                                  ? 'Lost Item'
                                  : 'Found Item'}

                                {' · '}

                                {result.sourceItem.category}
                              </p>

                              <p>
                                <strong>Location:</strong>{' '}
                                {result.sourceItem.location}
                              </p>

                              <Link
                                to={`/items/${result.sourceItem._id}`}
                                className="btn dashboard-secondary-btn"
                              >
                                View Your Report
                              </Link>

                            </div>


                            {/* Potential matching items */}

                            <MatchSuggestions
                              matches={result.matches}
                              title={`Matches for ${result.sourceItem.title}`}
                            />

                          </div>

                        )
                      )}

                    </div>

                  )}

                </>

              )}

            </section>

          )}

        </>

      )}

    </main>
  );
};


// ============================================
// AUTHENTICATED DASHBOARD WRAPPER
//
// SECURITY IMPROVEMENT:
//
// Each authenticated user receives a separate
// DashboardContent instance.
//
// React's key property ensures that all previous
// dashboard state is discarded when the user ID
// changes.
//
// This prevents another user's claims, reports,
// matches, filters or messages from remaining
// visible after an account change.
// ============================================

const Dashboard = () => {

  const { user } = useAuth();

  const userId = user?._id || user?.id;


  // Do not render private dashboard content
  // when there is no authenticated user ID.

  if (!userId) {

    return (

      <main className="container user-dashboard">

        <EmptyState
          title="Sign in required"
          description="Sign in to view your personal dashboard."
          link="/login"
          linkLabel="Login"
        />

      </main>

    );

  }


  // A different user ID creates a fresh
  // DashboardContent component and fresh state.

  return (

    <DashboardContent
      key={String(userId)}
      user={user}
      userId={String(userId)}
    />

  );

};

export default Dashboard;
