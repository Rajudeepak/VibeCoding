import React from 'react';

// Card for mobile view
const AssetCard = ({ asset, onEdit, onDelete }) => (
  <div className="bg-white shadow-sm rounded-lg p-4">
    <div className="flex justify-between items-start mb-3">
      <div>
        <p className="text-sm font-bold text-gray-900">{asset.assetTag}</p>
        <p className="text-sm text-gray-600">{asset.model}</p>
      </div>
      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
        asset.status === 'Assigned' ? 'bg-green-100 text-green-800' :
        asset.status === 'In Stock' ? 'bg-blue-100 text-blue-800' :
        asset.status === 'Needs Repair' ? 'bg-yellow-100 text-yellow-800' :
        asset.status === 'Decommissioned' ? 'bg-gray-100 text-gray-800' :
        'bg-pink-100 text-pink-800'
      }`}>
        {asset.status}
      </span>
    </div>
    <div className="border-t border-gray-200 pt-3 space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-gray-500">Type</span>
        <span className="font-medium text-gray-800">{asset.type}</span>
      </div>
      <div className="flex justify-between text-sm">
        <span className="text-gray-500">Assigned To</span>
        <span className="font-medium text-gray-800">{asset.assignedTo || 'N/A'}</span>
      </div>
    </div>
    <div className="mt-4 flex justify-end space-x-4">
      <button onClick={() => onEdit(asset)} className="text-indigo-600 hover:text-indigo-900 font-medium text-sm">Edit</button>
      <button onClick={() => onDelete(asset._id)} className="text-red-600 hover:text-red-900 font-medium text-sm">Delete</button>
    </div>
  </div>
);

// Icon to show sort direction
const SortIcon = ({ direction }) => {
  if (!direction) {
    // Neutral icon for sortable columns that are not currently sorted
    return <span className="text-gray-300">↕</span>;
  }
  return direction === 'asc' ? <span className="text-gray-800">▲</span> : <span className="text-gray-800">▼</span>;
};

// Table Header for desktop view
const TableHeader = ({ onSort, sortConfig }) => {
  const headers = [
    { key: 'assetTag', label: 'Asset Tag' },
    { key: 'type', label: 'Type' },
    { key: 'model', label: 'Model' },
    { key: 'status', label: 'Status' },
    { key: 'assignedTo', label: 'Assigned To' },
  ];

  return (
    <thead className="bg-gray-100">
      <tr>
        {headers.map(({ key, label }) => (
          <th key={key} scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer select-none" onClick={() => onSort(key)}>
            <div className="flex items-center">
              {label}
              <span className="ml-2"><SortIcon direction={sortConfig.key === key ? sortConfig.direction : null} /></span>
            </div>
          </th>
        ))}
        <th scope="col" className="relative px-6 py-3">
          <span className="sr-only">Actions</span>
        </th>
      </tr>
    </thead>
  );
};

// Table Row for desktop view
const TableRow = ({ asset, onEdit, onDelete }) => (
  <tr key={asset._id} className="hover:bg-gray-50">
    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{asset.assetTag}</td>
    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{asset.type}</td>
    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{asset.model}</td>
    <td className="px-6 py-4 whitespace-nowrap">
      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
        asset.status === 'Assigned' ? 'bg-green-100 text-green-800' :
        asset.status === 'In Stock' ? 'bg-blue-100 text-blue-800' :
        asset.status === 'Needs Repair' ? 'bg-yellow-100 text-yellow-800' :
        asset.status === 'Decommissioned' ? 'bg-gray-100 text-gray-800' :
        'bg-pink-100 text-pink-800'
      }`}>
        {asset.status}
      </span>
    </td>
    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{asset.assignedTo || 'N/A'}</td>
    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-4">
      <button onClick={() => onEdit(asset)} className="text-indigo-600 hover:text-indigo-900">Edit</button>
      <button onClick={() => onDelete(asset._id)} className="text-red-600 hover:text-red-900">Delete</button>
    </td>
  </tr>
);

// Reusable component to render either cards or table rows
const AssetDisplay = ({ assets, onEdit, onDelete, onSort, sortConfig }) => (
  <>
    {/* Mobile Card View */}
    <div className="md:hidden space-y-4">
      {assets.map((asset) => (
        <AssetCard key={asset._id} asset={asset} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </div>

    {/* Desktop Table View */}
    <div className="hidden md:block">
      <table className="min-w-full divide-y divide-gray-200">
        <TableHeader onSort={onSort} sortConfig={sortConfig} />
        <tbody className="bg-white divide-y divide-gray-200">
          {assets.map((asset) => (
            <TableRow key={asset._id} asset={asset} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </tbody>
      </table>
    </div>
  </>
);

const AssetList = ({ assets, groupBy, onEdit, onDelete, onSort, sortConfig }) => {
  if (!assets || assets.length === 0) {
    return <p className="p-6 text-center text-gray-500">No assets found.</p>;
  }

  if (groupBy) {
    const groupedAssets = assets.reduce((acc, asset) => {
      const key = asset[groupBy] || 'Uncategorized';
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(asset);
      return acc;
    }, {});

    return (
      <div className="space-y-6 md:space-y-8">
        {Object.entries(groupedAssets).map(([groupName, groupAssets]) => (
          <div key={groupName} className="md:bg-white md:shadow-sm md:rounded-lg md:overflow-hidden">
            <h3 className="text-lg font-semibold px-4 py-2 md:p-4 md:border-b capitalize bg-gray-50 md:bg-transparent">{groupName} ({groupAssets.length})</h3>
            <div className="px-2 py-2 md:p-0">
              <AssetDisplay assets={groupAssets} onEdit={onEdit} onDelete={onDelete} onSort={onSort} sortConfig={sortConfig} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Default flat list view
  return (
    <div className="px-2 py-2 md:p-0">
      <AssetDisplay assets={assets} onEdit={onEdit} onDelete={onDelete} onSort={onSort} sortConfig={sortConfig} />
    </div>
  );
};

export default AssetList;