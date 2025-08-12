import React from 'react';

const TableHeader = ({ onSort, sortBy, sortOrder }) => {
  const SortableHeader = ({ children, columnKey }) => {
    const isSorted = sortBy === columnKey;
    const icon = isSorted ? (sortOrder === 'asc' ? '▲' : '▼') : '↕';
    return (
      <th
        scope="col"
        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer select-none"
        onClick={() => onSort(columnKey)}
      >
        {children} <span className="text-gray-400">{icon}</span>
      </th>
    );
  };

  return (
    <thead className="bg-gray-50">
      <tr>
        <SortableHeader columnKey="assetTag">Asset Tag</SortableHeader>
        <SortableHeader columnKey="type">Type</SortableHeader>
        <SortableHeader columnKey="model">Model</SortableHeader>
        <SortableHeader columnKey="status">Status</SortableHeader>
        <SortableHeader columnKey="assignedTo">Assigned To</SortableHeader>
        <SortableHeader columnKey="purchaseDate">Purchase Date</SortableHeader>
        <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
      </tr>
    </thead>
  );
};

const TableRow = ({ asset, onEdit, onDelete }) => (
  <tr key={asset._id}>
    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{asset.assetTag}</td>
    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{asset.type}</td>
    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{asset.model}</td>
    <td className="px-6 py-4 whitespace-nowrap">
      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
        asset.status === 'Assigned' ? 'bg-green-100 text-green-800' :
        asset.status === 'In Stock' ? 'bg-blue-100 text-blue-800' :
        asset.status === 'Needs Repair' ? 'bg-yellow-100 text-yellow-800' :
        'bg-gray-100 text-gray-800' // for Decommissioned
      }`}>
        {asset.status}
      </span>
    </td>
    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{asset.assignedTo || 'N/A'}</td>
    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{asset.purchaseDate ? new Date(asset.purchaseDate).toLocaleDateString() : 'N/A'}</td>
    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
      <button onClick={() => onEdit(asset)} className="text-indigo-600 hover:text-indigo-900">Edit</button>
      <button onClick={() => onDelete(asset._id)} className="text-red-600 hover:text-red-900">Delete</button>
    </td>
  </tr>
);

const AssetList = ({ assets, groupBy, onEdit, onDelete, onSort, sortBy, sortOrder }) => {
  if (!assets || assets.length === 0) {
    return <p className="text-center text-gray-500">No assets found.</p>;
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
      <div className="space-y-8">
        {Object.entries(groupedAssets).map(([groupName, groupAssets]) => (
          <div key={groupName} className="bg-white shadow-md rounded-lg overflow-hidden">
            <h3 className="text-lg font-semibold p-4 border-b capitalize">{groupName} ({groupAssets.length})</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <TableHeader onSort={onSort} sortBy={sortBy} sortOrder={sortOrder} />
                <tbody className="bg-white divide-y divide-gray-200">
                  {groupAssets.map((asset) => (
                    <TableRow key={asset._id} asset={asset} onEdit={onEdit} onDelete={onDelete} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Default flat list view
  return (
    <div className="bg-white shadow-md rounded-lg overflow-hidden">
      <h3 className="text-lg font-semibold p-4 border-b">All Assets ({assets.length})</h3>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <TableHeader onSort={onSort} sortBy={sortBy} sortOrder={sortOrder} />
          <tbody className="bg-white divide-y divide-gray-200">
            {assets.map((asset) => (
              <TableRow key={asset._id} asset={asset} onEdit={onEdit} onDelete={onDelete} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AssetList;