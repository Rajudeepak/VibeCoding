import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAssets, getStats, createAsset, updateAsset, deleteAsset } from '../services/api';
import AssetList from '../components/dashboard/AssetList';
import AssetFormModal from '../components/dashboard/AssetFormModal';
import SummaryCards from '../components/dashboard/SummaryCards';
import AssetCharts from '../components/dashboard/AssetCharts';

const DashboardPage = () => {
  const [assets, setAssets] = useState([]);
  const [chartAssets, setChartAssets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [userInfo, setUserInfo] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [groupBy, setGroupBy] = useState(''); // '' (none), 'type', or 'status'
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState('purchaseDate');
  const [sortOrder, setSortOrder] = useState('desc');
  const [refreshKey, setRefreshKey] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUserInfo = localStorage.getItem('userInfo');
    if (storedUserInfo) {
      setUserInfo(JSON.parse(storedUserInfo));
    }
  }, []);

  // Debounce search term to avoid making API calls on every keystroke
  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setCurrentPage(1); // Reset to first page on new search
    }, 300);

    return () => {
      clearTimeout(timerId);
    };
  }, [searchTerm]);

  // Fetch overview data (for stats cards and charts) on mount and refresh
  useEffect(() => {
    const fetchOverviewData = async () => {
      setIsLoading(true);
      try {
        // For charts and stats, we get all assets, filtered by the search term
        const [chartResponse, statsResponse] = await Promise.all([
          getAssets({ limit: 0, search: debouncedSearchTerm }),
          getStats(),
        ]);

        setChartAssets(chartResponse.data.assets || []);
        setStats(statsResponse.data);
      } catch (err) {
        console.error("Failed to fetch overview data:", err);
        setChartAssets([]);
        setStats(null);
      }
      // We set loading to false after the list has also loaded.
    };

    fetchOverviewData();
  }, [debouncedSearchTerm, refreshKey]);

  // Fetch the paginated and sorted asset list for the table.
  useEffect(() => {
    const fetchAssetList = async () => {
      setIsLoading(true);
      try {
        const listParams = { page: currentPage, limit: 10, sortBy, sortOrder, search: debouncedSearchTerm };
        const listResponse = await getAssets(listParams);
        setAssets(listResponse.data.assets || []);
        setTotalPages(listResponse.data.totalPages || 1);
      } catch (err) {
        console.error("Failed to fetch asset list:", err);
        setAssets([]);
        setTotalPages(1);
      }
      setIsLoading(false);
    };
    
    fetchAssetList();
  }, [currentPage, sortBy, sortOrder, debouncedSearchTerm, refreshKey]);

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    navigate('/login');
  };

  const handleOpenModal = (asset = null) => {
    setEditingAsset(asset);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSaveAsset = async (assetData) => {
    try {
      if (editingAsset) {
        // Note: MongoDB uses `_id`
        await updateAsset(editingAsset._id, assetData);
      } else {
        await createAsset(assetData);
      }
      // Trigger a data refresh
      setRefreshKey(oldKey => oldKey + 1);
      handleCloseModal();
    } catch (error) {
      console.error('Failed to save asset:', error);
    }
  };

  const handleDeleteAsset = async (assetId) => {
    if (window.confirm('Are you sure you want to delete this asset?')) {
      try {
        await deleteAsset(assetId);
        // Trigger a data refresh by changing the key
        setRefreshKey(oldKey => oldKey + 1);
      } catch (error) {
        console.error('Failed to delete asset:', error);
      }
    }
  };

  const handleSort = (newSortBy) => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('desc');
    }
    // Reset to first page when sort changes
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <>
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Asset Dashboard
            </h1>
            {userInfo && userInfo.organization && (
              <p className="text-sm text-gray-500 mt-1">Organization: {userInfo.organization.name}</p>
            )}
          </div>
          <div>
            <button
              onClick={() => handleOpenModal()}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mr-4"
            >
              Add New Asset
            </button>
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
            >
              Logout
            </button>
          </div>
        </div>
      </header>
      <main>
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="text-center py-10">
              <p className="text-gray-500">Loading dashboard...</p>
            </div>
          ) : (
            <>
          <SummaryCards stats={stats} />
          <AssetCharts assets={chartAssets} />
          <div className="mt-6 px-4 py-6 sm:px-0">
            <div className="bg-white p-4 rounded-lg shadow-md mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
              <input
                type="text"
                placeholder="Search by tag, type, model, status..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-1/3 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">Group by:</span>
                <button onClick={() => setGroupBy('')} className={`px-3 py-1 text-sm rounded-md ${!groupBy ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800'}`}>None</button>
                <button onClick={() => setGroupBy('type')} className={`px-3 py-1 text-sm rounded-md ${groupBy === 'type' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800'}`}>Type</button>
                <button onClick={() => setGroupBy('status')} className={`px-3 py-1 text-sm rounded-md ${groupBy === 'status' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800'}`}>Status</button>
              </div>
            </div>
            <AssetList
              assets={assets}
              groupBy={groupBy}
              onSort={handleSort}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onEdit={handleOpenModal}
              onDelete={handleDeleteAsset}
            />
            <div className="flex justify-center items-center mt-6 space-x-4">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="text-gray-700">Page {currentPage} of {totalPages}</span>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages || totalPages === 0}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
            </>
          )}
        </div>
      </main>
      {isModalOpen && (
        <AssetFormModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSave={handleSaveAsset}
          asset={editingAsset}
        />
      )}
    </>
  );
};

export default DashboardPage;
