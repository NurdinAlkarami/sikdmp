import React, { useState } from 'react';
import { useData } from '../App';
import { BusinessUnit } from '../types';
import BusinessUnitModal from './BusinessUnitModal';
import ConfirmModal from './ConfirmModal';
import EmployeeManagementModal from './EmployeeManagementModal';

const BusinessUnits: React.FC = () => {
    const { businessUnits, addBusinessUnit, updateBusinessUnit, deleteBusinessUnit, employees } = useData();
    const [isModalOpen, setModalOpen] = useState(false);
    const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
    const [isEmployeeModalOpen, setEmployeeModalOpen] = useState(false);
    const [selectedUnit, setSelectedUnit] = useState<BusinessUnit | null>(null);

    const handleOpenAddModal = () => {
        setSelectedUnit(null);
        setModalOpen(true);
    };

    const handleOpenEditModal = (unit: BusinessUnit) => {
        setSelectedUnit(unit);
        setModalOpen(true);
    };

    const handleOpenDeleteModal = (unit: BusinessUnit) => {
        setSelectedUnit(unit);
        setDeleteModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (selectedUnit) {
            deleteBusinessUnit(selectedUnit.id);
        }
        setDeleteModalOpen(false);
        setSelectedUnit(null);
    };

    const handleFormSubmit = (data: Omit<BusinessUnit, 'id'> | BusinessUnit) => {
        let success = false;
        if ('id' in data) {
            success = updateBusinessUnit(data);
        } else {
            success = addBusinessUnit(data);
        }
        if (success) {
            setModalOpen(false);
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Manajemen Unit Usaha</h2>
                <button onClick={handleOpenAddModal} className="bg-primary-light hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md">
                    + Tambah Unit Usaha
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {businessUnits.map(unit => {
                    const unitEmployees = employees.filter(e => e.businessUnitId === unit.id);
                    return (
                        <div key={unit.id} className="border dark:border-gray-700 rounded-lg p-4 flex flex-col justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-primary-light dark:text-red-400">{unit.name}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Penanggung Jawab: {unit.managerName}</p>
                                <p className="text-sm mt-2">{unit.description}</p>
                                <div className="mt-4">
                                    <h4 className="font-semibold text-sm">Karyawan:</h4>
                                    {unitEmployees.length > 0 ? (
                                        <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400">
                                            {unitEmployees.map(e => <li key={e.id}>{e.name} ({e.position})</li>)}
                                        </ul>
                                    ) : (
                                        <p className="text-xs italic text-gray-500">Belum ada karyawan.</p>
                                    )}
                                </div>
                            </div>
                            <div className="flex justify-end items-center space-x-2 mt-4">
                                <button onClick={() => { setSelectedUnit(unit); setEmployeeModalOpen(true); }} className="text-sm text-green-600 hover:text-green-800 font-semibold">Kelola Karyawan</button>
                                <div className="flex-grow"></div>
                                <button onClick={() => handleOpenEditModal(unit)} className="text-blue-500 hover:text-blue-700"><EditIcon/></button>
                                <button onClick={() => handleOpenDeleteModal(unit)} className="text-red-500 hover:text-red-700"><TrashIcon/></button>
                            </div>
                        </div>
                    )
                })}
                {businessUnits.length === 0 && (
                     <div className="col-span-full text-center py-10 text-gray-500">
                        <p>Belum ada unit usaha yang ditambahkan.</p>
                    </div>
                )}
            </div>
            
            <BusinessUnitModal
                isOpen={isModalOpen}
                onClose={() => setModalOpen(false)}
                onSubmit={handleFormSubmit}
                initialData={selectedUnit}
            />

            <EmployeeManagementModal
                isOpen={isEmployeeModalOpen}
                onClose={() => setEmployeeModalOpen(false)}
                unit={selectedUnit}
            />

            {selectedUnit && (
                 <ConfirmModal
                    isOpen={isDeleteModalOpen}
                    onClose={() => setDeleteModalOpen(false)}
                    onConfirm={handleConfirmDelete}
                    title="Konfirmasi Hapus"
                    message={`Apakah Anda yakin ingin menghapus unit usaha "${selectedUnit.name}"?`}
                />
            )}
        </div>
    );
};

const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" /></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;

export default BusinessUnits;