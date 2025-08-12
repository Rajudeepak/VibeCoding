import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAssets, getStats, createAsset, updateAsset, deleteAsset } from '../services/api';
import AssetList from '../components/dashboard/AssetList';
import AssetFormModal from '../components/dashboard/AssetFormModal';
import SummaryCards from '../components/dashboard/SummaryCards';
import AssetCharts from '../components/dashboard/AssetCharts';

const DashboardPage = () => {
  const [assets, setAssets] = useState([]);
  const [stats, setStats] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [userInfo, setUserInfo] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [groupBy, setGroupBy] = useState(''); // '' (none), 'type', or 'status'
  const navigate = useNavigate();

  useEffect(() => {
    const storedUserInfo = localStorage.getItem('userInfo');
    if (storedUserInfo) {
      setUserInfo(JSON.parse(storedUserInfo));
    }
  }, []);

  const fetchData = useCallback(async () => {
    try {
      const params = {};
      if (searchTerm) {
        params.search = searchTerm;
      }

      // When searching, only update the assets list.
      // Otherwise, fetch both assets and the total stats.
      if (searchTerm) {
        const assetsResponse = await getAssets(params);
        setAssets(assetsResponse.data);
      } else {
        const [assetsResponse, statsResponse] = await Promise.all([
          getAssets(params),
          getStats(),
        ]);
        setAssets(assetsResponse.data);
        setStats(statsResponse.data);
      }
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
    }
  }, [searchTerm]); // Re-fetch when searchTerm changes

  useEffect(() => {
    // Debounce the search input to avoid excessive API calls
    const delayDebounceFn = setTimeout(() => {
      fetchData();
    }, 300); // 300ms delay

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, fetchData]);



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
      fetchData(); // Refresh all data
      handleCloseModal();
    } catch (error) {
      console.error('Failed to save asset:', error);
    }
  };

  const handleDeleteAsset = async (assetId) => {
    if (window.confirm('Are you sure you want to delete this asset?')) {
      try {
        await deleteAsset(assetId);
        fetchData(); // Refresh all data
      } catch (error) {
        console.error('Failed to delete asset:', error);
      }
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
          <SummaryCards stats={stats} />
          <AssetCharts assets={assets} />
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
              onEdit={handleOpenModal}
              onDelete={handleDeleteAsset}
            />
          </div>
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
