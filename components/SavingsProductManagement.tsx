import React, { useState } from 'react';
import { useData } from '../App';
import { SavingsProduct } from '../types';
import ConfirmModal from './ConfirmModal';
import EditSavingsProductModal from './EditSavingsProductModal';
import EditFixedProductModal from './EditFixedProductModal';

const SavingsProductManagement: React.FC = () => {
    const { savingsProducts, addSavingsProduct, updateSavingsProduct, deleteSavingsProduct, updateSavingsProductAmount } = useData();
    const [newProductName, setNewProductName] = useState('');
    const [editingProduct, setEditingProduct] = useState<SavingsProduct | null>(null);
    const [editingFixedProduct, setEditingFixedProduct] = useState<SavingsProduct | null>(null);
    const [deletingProduct, setDeletingProduct] = useState<SavingsProduct | null>(null);

    const handleAddProduct = (e: React.FormEvent) => {
        e.preventDefault();
        if (newProductName.trim()) {
            if (addSavingsProduct(newProductName.trim())) {
                setNewProductName('');
            }
        }
    };

    const handleUpdateProduct = (newName: string) => {
        if (editingProduct) {
            updateSavingsProduct(editingProduct.id, newName);
        }
        setEditingProduct(null);
    };
    
    const handleUpdateFixedProduct = (newAmount: number) => {
        if(editingFixedProduct) {
            updateSavingsProductAmount(editingFixedProduct.id, newAmount);
        }
        setEditingFixedProduct(null);
    }

    const handleDeleteProduct = () => {
        if (deletingProduct) {
            deleteSavingsProduct(deletingProduct.id);
        }
        setDeletingProduct(null);
    };

    return (
        <div>
            <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">Kelola Jenis Simpanan</h2>
            
            <form onSubmit={handleAddProduct} className="flex gap-2 mb-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <input
                    type="text"
                    value={newProductName}
                    onChange={(e) => setNewProductName(e.target.value)}
                    placeholder="Nama Jenis Simpanan Baru (e.g. Simpanan Qurban)"
                    className="flex-grow p-2 border rounded-md bg-transparent dark:border-gray-600"
                    required
                />
                <button type="submit" className="bg-primary-light text-white px-4 py-2 rounded-md hover:bg-red-700 font-semibold">
                    + Tambah
                </button>
            </form>

            <div className="space-y-2">
                {savingsProducts.map(product => (
                    <div key={product.id} className="flex justify-between items-center p-3 border dark:border-gray-700 rounded-md">
                        <div className="flex items-center gap-3">
                            <span className="font-medium">{product.name}</span>
                            {product.isFixed && (
                                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                    Baku
                                </span>
                            )}
                        </div>
                        <div className="space-x-2">
                            <button 
                                onClick={() => product.isFixed ? setEditingFixedProduct(product) : setEditingProduct(product)} 
                                className="text-blue-500 hover:text-blue-700" 
                                title="Edit"
                            >
                                <EditIcon />
                            </button>
                            <button 
                                onClick={() => setDeletingProduct(product)} 
                                className="text-red-500 hover:text-red-700 disabled:text-gray-400 disabled:cursor-not-allowed" 
                                title="Hapus"
                                disabled={product.isFixed}
                            >
                                <TrashIcon />
                            </button>
                        </div>
                    </div>
                ))}
                {savingsProducts.length === 0 && (
                     <p className="text-center text-gray-500 py-4">Belum ada jenis simpanan. Silakan tambahkan satu.</p>
                )}
            </div>

            {editingProduct && (
                <EditSavingsProductModal
                    isOpen={!!editingProduct}
                    onClose={() => setEditingProduct(null)}
                    onSubmit={handleUpdateProduct}
                    product={editingProduct}
                />
            )}
            
            {editingFixedProduct && (
                <EditFixedProductModal
                    isOpen={!!editingFixedProduct}
                    onClose={() => setEditingFixedProduct(null)}
                    onSubmit={handleUpdateFixedProduct}
                    product={editingFixedProduct}
                />
            )}
            
            {deletingProduct && (
                <ConfirmModal
                    isOpen={!!deletingProduct}
                    onClose={() => setDeletingProduct(null)}
                    onConfirm={handleDeleteProduct}
                    title="Konfirmasi Hapus"
                    message={`Apakah Anda yakin ingin menghapus "${deletingProduct.name}"?`}
                />
            )}
        </div>
    );
};

const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" /></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;

export default SavingsProductManagement;