import React, { useState, useMemo } from 'react';
import { BusinessUnit, Employee } from '../types';
import { useData } from '../App';
import EmployeeFormModal from './EmployeeFormModal';
import ConfirmModal from './ConfirmModal';

interface EmployeeManagementModalProps {
    isOpen: boolean;
    onClose: () => void;
    unit: BusinessUnit | null;
}

const EmployeeManagementModal: React.FC<EmployeeManagementModalProps> = ({ isOpen, onClose, unit }) => {
    const { employees, addEmployee, updateEmployee, deleteEmployee } = useData();
    const [isFormModalOpen, setFormModalOpen] = useState(false);
    const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

    const unitEmployees = useMemo(() => {
        if (!unit) return [];
        return employees.filter(e => e.businessUnitId === unit.id);
    }, [employees, unit]);

    if (!isOpen || !unit) return null;

    const handleOpenAddModal = () => {
        setSelectedEmployee(null);
        setFormModalOpen(true);
    };

    const handleOpenEditModal = (employee: Employee) => {
        setSelectedEmployee(employee);
        setFormModalOpen(true);
    };

    const handleOpenDeleteModal = (employee: Employee) => {
        setSelectedEmployee(employee);
        setDeleteModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (selectedEmployee) {
            deleteEmployee(selectedEmployee.id);
        }
        setDeleteModalOpen(false);
        setSelectedEmployee(null);
    };

    const handleFormSubmit = (data: Omit<Employee, 'id' | 'businessUnitId'> | Employee) => {
        if ('id' in data) {
            updateEmployee(data);
        } else {
            addEmployee({ ...data, businessUnitId: unit.id });
        }
        setFormModalOpen(false);
    };

    return (
        <>
            <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-lg">
                    <h2 className="text-2xl font-bold mb-2">Kelola Karyawan</h2>
                    <p className="text-gray-500 dark:text-gray-400 mb-4">Unit Usaha: {unit.name}</p>
                    
                    <div className="flex justify-end mb-4">
                        <button onClick={handleOpenAddModal} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md text-sm">
                            + Tambah Karyawan
                        </button>
                    </div>

                    <div className="space-y-2 max-h-80 overflow-y-auto">
                        {unitEmployees.map(employee => (
                            <div key={employee.id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-md">
                                <div>
                                    <p className="font-semibold">{employee.name}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{employee.position}</p>
                                </div>
                                <div className="space-x-2">
                                    <button onClick={() => handleOpenEditModal(employee)} className="text-blue-500 hover:text-blue-700"><EditIcon/></button>
                                    <button onClick={() => handleOpenDeleteModal(employee)} className="text-red-500 hover:text-red-700"><TrashIcon/></button>
                                </div>
                            </div>
                        ))}
                        {unitEmployees.length === 0 && <p className="text-center text-gray-500 py-6">Belum ada karyawan di unit ini.</p>}
                    </div>

                    <div className="flex justify-end pt-6">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">
                            Tutup
                        </button>
                    </div>
                </div>
            </div>

            <EmployeeFormModal
                isOpen={isFormModalOpen}
                onClose={() => setFormModalOpen(false)}
                onSubmit={handleFormSubmit}
                initialData={selectedEmployee}
            />

            {selectedEmployee && (
                <ConfirmModal
                    isOpen={isDeleteModalOpen}
                    onClose={() => setDeleteModalOpen(false)}
                    onConfirm={handleConfirmDelete}
                    title="Konfirmasi Hapus Karyawan"
                    message={`Apakah Anda yakin ingin menghapus karyawan "${selectedEmployee.name}"?`}
                />
            )}
        </>
    );
};

const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" /></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;

export default EmployeeManagementModal;