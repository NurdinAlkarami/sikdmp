

import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../App';
import { Member } from '../types';
import MemberCard from './MemberCard';
import MemberFormModal from './AddMemberModal';
import ConfirmModal from './ConfirmModal';
import ImportMemberModal from './ImportMemberModal';

const MemberList: React.FC = () => {
    const { members, dusunList, addMember, updateMember, deleteMember, updateMultipleMembersStatus, deleteMultipleMembers, getPrincipalSavingsStatus } = useData();
    const [filter, setFilter] = useState({ dusun: '', rt: '', status: '', search: '' });
    const [selectedMember, setSelectedMember] = useState<Member | null>(null);
    const [isCardModalOpen, setCardModalOpen] = useState(false);
    const [isFormModalOpen, setFormModalOpen] = useState(false);
    const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
    const [isBulkDeleteModalOpen, setBulkDeleteModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [isImportModalOpen, setImportModalOpen] = useState(false);
    const [selectedMemberIds, setSelectedMemberIds] = useState<Set<string>>(new Set());
    const [currentPage, setCurrentPage] = useState(1);
    const [membersPerPage] = useState(10);


    const filteredMembers = useMemo(() => members.filter(member => {
        const searchLower = filter.search.toLowerCase();
        return (
            (filter.dusun === '' || member.dusun === filter.dusun) &&
            (filter.rt === '' || member.rt === filter.rt) &&
            (filter.status === '' || (filter.status === 'active' ? member.isActive : !member.isActive)) &&
            (filter.search === '' || member.name.toLowerCase().includes(searchLower) || member.memberNumber.includes(searchLower) || member.nik.includes(searchLower))
        );
    }), [members, filter]);

    useEffect(() => {
        setCurrentPage(1);
    }, [filter]);
    
    // Pagination logic
    const indexOfLastMember = currentPage * membersPerPage;
    const indexOfFirstMember = indexOfLastMember - membersPerPage;
    const currentMembers = filteredMembers.slice(indexOfFirstMember, indexOfLastMember);
    const totalPages = Math.ceil(filteredMembers.length / membersPerPage);

    const paginate = (pageNumber: number) => {
        if (pageNumber > 0 && pageNumber <= totalPages) {
            setCurrentPage(pageNumber);
        }
    };
    
    const handleGenerateCard = (member: Member) => {
        setSelectedMember(member);
        setCardModalOpen(true);
    };

    const handleOpenAddModal = () => {
        setIsEditMode(false);
        setSelectedMember(null);
        setFormModalOpen(true);
    };

    const handleOpenEditModal = (member: Member) => {
        setIsEditMode(true);
        setSelectedMember(member);
        setFormModalOpen(true);
    };
    
    const handleOpenDeleteModal = (member: Member) => {
        setSelectedMember(member);
        setDeleteModalOpen(true);
    };
    
    const handleConfirmDelete = () => {
        if (selectedMember) {
            deleteMember(selectedMember.id);
        }
        setDeleteModalOpen(false);
        setSelectedMember(null);
    };
    
    const handleFormSubmit = (
        memberData: Omit<Member, 'id' | 'memberNumber' | 'joinDate' | 'isActive'> | Member,
        initialPokokDeposit: number,
        initialWajibDeposit: number
    ) => {
        if (isEditMode && 'id' in memberData) {
            updateMember(memberData as Member);
        } else {
            addMember(
                memberData as Omit<Member, 'id' | 'memberNumber' | 'joinDate' | 'isActive'>,
                initialPokokDeposit,
                initialWajibDeposit
            );
        }
        setFormModalOpen(false);
    };

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedMemberIds(new Set(currentMembers.map(m => m.id)));
        } else {
            setSelectedMemberIds(new Set());
        }
    };

    const handleSelectOne = (e: React.ChangeEvent<HTMLInputElement>, id: string) => {
        const newSet = new Set(selectedMemberIds);
        if (e.target.checked) {
            newSet.add(id);
        } else {
            newSet.delete(id);
        }
        setSelectedMemberIds(newSet);
    };
    
    const handleBulkActivate = () => {
        updateMultipleMembersStatus(Array.from(selectedMemberIds), true);
        setSelectedMemberIds(new Set());
    };
    
    const handleBulkDeactivate = () => {
        updateMultipleMembersStatus(Array.from(selectedMemberIds), false);
        setSelectedMemberIds(new Set());
    };
    
    const handleBulkDelete = () => {
        deleteMultipleMembers(Array.from(selectedMemberIds));
        setBulkDeleteModalOpen(false);
        setSelectedMemberIds(new Set());
    };

    const handleExportCsv = () => {
        const headers = ['No. Anggota', 'Nama', 'NIK', 'Dusun', 'RT', 'Simpanan Pokok', 'Status'];
        const rows = filteredMembers.map(member => {
            const principalSavings = getPrincipalSavingsStatus(member.id);
            return [
                member.memberNumber,
                member.name,
                `'${member.nik}`, // Prepend with ' to treat as text in Excel
                member.dusun,
                member.rt,
                principalSavings.paid,
                member.isActive ? 'Aktif' : 'Non-Aktif'
            ];
        });
        const csvContent = "data:text/csv;charset=utf-8,"
            + [headers.join(","), ...rows.map(row => row.map(String).join(","))].join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "daftar_anggota_sikdmp.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    
    const handlePrint = () => {
        window.print();
    };

    return (
        <>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md space-y-4">
                <div className="flex flex-wrap gap-4 items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Daftar Anggota ({filteredMembers.length})</h2>
                    <div className="flex flex-wrap gap-2">
                        <button onClick={handleOpenAddModal} className="bg-primary-light hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors text-sm">
                            + Tambah Anggota
                        </button>
                        <button onClick={() => setImportModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition-colors text-sm">
                            Import CSV
                        </button>
                        <button onClick={handleExportCsv} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md transition-colors text-sm">
                            Export CSV
                        </button>
                         <button onClick={handlePrint} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-md transition-colors text-sm print:hidden">
                            Print
                        </button>
                    </div>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    <input
                        type="text"
                        placeholder="Cari (Nama, NIK, No. Anggota)..."
                        value={filter.search}
                        onChange={e => setFilter({ ...filter, search: e.target.value })}
                        className="p-2 border rounded-md bg-transparent dark:border-gray-600"
                    />
                    <select value={filter.dusun} onChange={e => setFilter({ ...filter, dusun: e.target.value, rt: '' })} className="p-2 border rounded-md bg-transparent dark:border-gray-600">
                        <option value="">Semua Dusun</option>
                        {dusunList.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                    </select>
                    <select value={filter.rt} onChange={e => setFilter({ ...filter, rt: e.target.value })} disabled={!filter.dusun} className="p-2 border rounded-md bg-transparent dark:border-gray-600">
                        <option value="">Semua RT</option>
                        {filter.dusun && dusunList.find(d => d.name === filter.dusun)?.rts.map(rt => <option key={rt} value={rt}>{rt}</option>)}
                    </select>
                     <select value={filter.status} onChange={e => setFilter({ ...filter, status: e.target.value })} className="p-2 border rounded-md bg-transparent dark:border-gray-600">
                        <option value="">Semua Status</option>
                        <option value="active">Aktif</option>
                        <option value="inactive">Non-Aktif</option>
                    </select>
                </div>
                
                 {/* Bulk Actions */}
                {selectedMemberIds.size > 0 && (
                     <div className="flex items-center gap-4 p-3 bg-red-50 dark:bg-red-900/30 rounded-md">
                        <span className="text-sm font-semibold">{selectedMemberIds.size} anggota dipilih.</span>
                        <div className="flex gap-2">
                           <button onClick={handleBulkActivate} className="text-sm bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-md">Aktifkan</button>
                           <button onClick={handleBulkDeactivate} className="text-sm bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-md">Non-Aktifkan</button>
                           <button onClick={() => setBulkDeleteModalOpen(true)} className="text-sm bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-md">Hapus</button>
                        </div>
                    </div>
                )}


                <div id="member-list-print-area" className="overflow-x-auto">
                    <table className="w-full text-left table-auto">
                        <thead>
                            <tr className="border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                                <th className="p-3 w-10 print:hidden"><input type="checkbox" onChange={handleSelectAll} checked={selectedMemberIds.size > 0 && selectedMemberIds.size === currentMembers.length} /></th>
                                <th className="p-3">No. Anggota</th>
                                <th className="p-3">Nama</th>
                                <th className="p-3">Wilayah</th>
                                <th className="p-3">Status</th>
                                <th className="p-3 text-center print:hidden">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentMembers.map(member => (
                                <tr key={member.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/30">
                                    <td className="p-3 print:hidden"><input type="checkbox" onChange={(e) => handleSelectOne(e, member.id)} checked={selectedMemberIds.has(member.id)} /></td>
                                    <td className="p-3 font-mono">{member.memberNumber}</td>
                                    <td className="p-3">
                                        <div className="flex items-center gap-3">
                                            <img src={member.photo} alt={member.name} className="w-10 h-10 rounded-full object-cover"/>
                                            <div>
                                                <p className="font-semibold">{member.name}</p>
                                                <p className="text-sm text-gray-500">{member.nik}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-3">{member.dusun}, RT {member.rt}</td>
                                    <td className="p-3">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${member.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-700'}`}>
                                            {member.isActive ? 'Aktif' : 'Non-Aktif'}
                                        </span>
                                    </td>
                                    <td className="p-3 text-center print:hidden">
                                        <div className="flex justify-center gap-2">
                                            <button onClick={() => handleGenerateCard(member)} className="text-gray-500 hover:text-blue-600" title="Cetak Kartu"><CardIcon /></button>
                                            <button onClick={() => handleOpenEditModal(member)} className="text-gray-500 hover:text-green-600" title="Edit"><EditIcon /></button>
                                            <button onClick={() => handleOpenDeleteModal(member)} className="text-gray-500 hover:text-red-600" title="Hapus"><TrashIcon /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredMembers.length === 0 && (
                                <tr><td colSpan={6} className="text-center py-8 text-gray-500">Tidak ada anggota yang cocok dengan filter.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex justify-between items-center pt-4">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                            Halaman {currentPage} dari {totalPages}
                        </span>
                        <div className="flex gap-2">
                            <button onClick={() => paginate(currentPage - 1)} disabled={currentPage === 1} className="px-3 py-1 border rounded-md disabled:opacity-50 dark:border-gray-600">Sebelumnya</button>
                            <button onClick={() => paginate(currentPage + 1)} disabled={currentPage === totalPages} className="px-3 py-1 border rounded-md disabled:opacity-50 dark:border-gray-600">Berikutnya</button>
                        </div>
                    </div>
                )}
            </div>

            {isCardModalOpen && selectedMember && <MemberCard member={selectedMember} onClose={() => setCardModalOpen(false)} />}
            {isFormModalOpen && <MemberFormModal isOpen={isFormModalOpen} onClose={() => setFormModalOpen(false)} onSubmit={handleFormSubmit} isEditMode={isEditMode} initialData={selectedMember} />}
            {isImportModalOpen && <ImportMemberModal isOpen={isImportModalOpen} onClose={() => setImportModalOpen(false)} />}
            {isDeleteModalOpen && selectedMember && <ConfirmModal isOpen={isDeleteModalOpen} onClose={() => setDeleteModalOpen(false)} onConfirm={handleConfirmDelete} title="Konfirmasi Hapus" message={`Apakah Anda yakin ingin menghapus anggota "${selectedMember.name}"? Semua data simpanan terkait juga akan dihapus.`} />}
            {isBulkDeleteModalOpen && <ConfirmModal isOpen={isBulkDeleteModalOpen} onClose={() => setBulkDeleteModalOpen(false)} onConfirm={handleBulkDelete} title="Konfirmasi Hapus Massal" message={`Apakah Anda yakin ingin menghapus ${selectedMemberIds.size} anggota yang dipilih? Tindakan ini tidak dapat diurungkan.`} />}
        </>
    );
};

const CardIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>;
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" /></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;

export default MemberList;