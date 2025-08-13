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
    <div className="min-h-screen flex flex-col bg-gray-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div className="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <div className="ml-3">
              <h1 className="text-xl font-bold text-gray-900 tracking-tight">
                Asset Dashboard
              </h1>
              {userInfo && userInfo.organization && (
                <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-full">{userInfo.organization.name}</span>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => handleOpenModal()}
              className="inline-flex items-center justify-center p-2 sm:px-4 sm:py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              <span className="hidden sm:inline ml-2">New Asset</span>
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center justify-center p-2 sm:px-4 sm:py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <svg className="h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="hidden sm:inline ml-2">Logout</span>
            </button>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <div className="py-8">
          <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
            <SummaryCards stats={stats} />
            <div className="mt-8">
              <AssetCharts assets={assets} />
            </div>
            <div className="mt-8">
              <div className="bg-white shadow-sm sm:rounded-lg">
                <div className="px-4 py-5 sm:p-6 border-b border-gray-200">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="relative flex-1">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <input
                        type="text"
                        placeholder="Search assets..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-gray-700 mr-3">Group by:</span>
                      <span className="relative z-0 inline-flex shadow-sm rounded-md">
                        <button onClick={() => setGroupBy('')} type="button" className={`relative inline-flex items-center px-4 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${!groupBy ? 'text-indigo-600 bg-indigo-50' : 'text-gray-700 hover:bg-gray-50'} focus:z-10 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500`}>None</button>
                        <button onClick={() => setGroupBy('type')} type="button" className={`-ml-px relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium ${groupBy === 'type' ? 'text-indigo-600 bg-indigo-50' : 'text-gray-700 hover:bg-gray-50'} focus:z-10 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500`}>Type</button>
                        <button onClick={() => setGroupBy('status')} type="button" className={`-ml-px relative inline-flex items-center px-4 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${groupBy === 'status' ? 'text-indigo-600 bg-indigo-50' : 'text-gray-700 hover:bg-gray-50'} focus:z-10 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500`}>Status</button>
                      </span>
                    </div>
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
    </div>
  );
};

export default DashboardPage;
