
import React, { useState, useEffect, useRef } from 'react';
import { useData } from '../App';
import { Member } from '../types';
import WebcamCapture from './WebcamCapture';
import ImageCropModal from './ImageCropModal';
import PaymentGatewayModal from './PaymentGatewayModal';


interface MemberFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (
        memberData: Omit<Member, 'id' | 'memberNumber' | 'joinDate' | 'isActive'> | Member,
        initialPokokDeposit: number,
        initialWajibDeposit: number
    ) => void;
    isEditMode: boolean;
    initialData: Member | null;
}

const initialFormData = {
    nik: '',
    kk: '',
    name: '',
    birthPlace: '',
    birthDate: '',
    gender: 'Laki-laki' as 'Laki-laki' | 'Perempuan',
    address: '',
    dusun: '',
    rt: '',
    phone: '',
    photo: '',
    isActive: true,
};

type PendingSubmissionData = {
    memberData: Omit<Member, 'id' | 'memberNumber' | 'joinDate' | 'isActive'> | Member;
    initialPokokDeposit: number;
    initialWajibDeposit: number;
} | null;


const MemberFormModal: React.FC<MemberFormModalProps> = ({ isOpen, onClose, onSubmit, isEditMode, initialData }) => {
    const { dusunList, getWajibMonthlyAmount } = useData();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState(initialData || initialFormData);
    const [showWebcam, setShowWebcam] = useState(false);
    const [initialDeposits, setInitialDeposits] = useState({ pokok: '', wajib: String(getWajibMonthlyAmount()) });
    const [paymentMethod, setPaymentMethod] = useState('cash');

    const [imageToCrop, setImageToCrop] = useState<string | null>(null);
    const [isCropModalOpen, setCropModalOpen] = useState(false);
    
    const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);
    const [pendingSubmission, setPendingSubmission] = useState<PendingSubmissionData>(null);
    const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});
    
    const fileInputRef = useRef<HTMLInputElement>(null);

    const WAJIB_MONTHLY_AMOUNT = getWajibMonthlyAmount();

    useEffect(() => {
        if (isOpen) {
            setStep(1);
            setFormData(isEditMode && initialData ? initialData : initialFormData);
            setInitialDeposits({ pokok: '', wajib: String(WAJIB_MONTHLY_AMOUNT) });
            setPaymentMethod('cash');
            setShowWebcam(false);
            setImageToCrop(null);
            setCropModalOpen(false);
            setPaymentModalOpen(false);
            setPendingSubmission(null);
            setValidationErrors({});
        }
    }, [isOpen, isEditMode, initialData, WAJIB_MONTHLY_AMOUNT]);

    if (!isOpen) return null;
    
    const validateField = (name: string, value: string) => {
        let error = '';
        if (name === 'nik') {
            if (!value) error = 'NIK wajib diisi';
            else if (value.length !== 16) error = 'NIK harus 16 digit';
        } else if (name === 'kk') {
            if (!value) error = 'KK wajib diisi';
            else if (value.length !== 16) error = 'KK harus 16 digit';
        } else if (name === 'phone') {
            if (value && value.length < 10) error = 'Nomor HP minimal 10 digit';
        } else if (name === 'name') {
            if (!value.trim()) error = 'Nama wajib diisi';
        }
        setValidationErrors(prev => ({...prev, [name]: error}));
        return error === '';
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
             const { checked } = e.target as HTMLInputElement;
             setFormData(prev => ({...prev, [name]: checked}));
        } else {
             // Strict numeric input for ID fields
             if (['nik', 'kk', 'phone'].includes(name)) {
                if (/^\d*$/.test(value) && value.length <= 16) {
                    setFormData(prev => ({ ...prev, [name]: value }));
                    // Live validation for length
                    if (name === 'nik' || name === 'kk') {
                        if (value.length > 0 && value.length !== 16) {
                            setValidationErrors(prev => ({...prev, [name]: 'Harus 16 digit'}));
                        } else {
                             setValidationErrors(prev => {
                                 const newErrors = {...prev};
                                 delete newErrors[name];
                                 return newErrors;
                             });
                        }
                    }
                }
             } else {
                 setFormData(prev => ({ ...prev, [name]: value }));
                 if (name === 'name' && value.trim()) {
                      setValidationErrors(prev => {
                         const newErrors = {...prev};
                         delete newErrors[name];
                         return newErrors;
                     });
                 }
             }
        }
    };

    const handleDusunChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setFormData(prev => ({...prev, dusun: e.target.value, rt: ''}));
        setValidationErrors(prev => {
             const newErrors = {...prev};
             delete newErrors['dusun'];
             return newErrors;
         });
    }

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setImageToCrop(event.target?.result as string);
                setCropModalOpen(true);
            };
            reader.readAsDataURL(e.target.files[0]);
            // Important: Clear input so same file can be selected again
            e.target.value = '';
        }
    };
    
    const handleWebcamCapture = (imageSrc: string) => {
        setImageToCrop(imageSrc);
        setCropModalOpen(true);
        setShowWebcam(false);
    };

    const handleSaveCrop = (croppedImage: string) => {
        setFormData(prev => ({ ...prev, photo: croppedImage }));
        setCropModalOpen(false);
        setImageToCrop(null);
        setValidationErrors(prev => {
             const newErrors = {...prev};
             delete newErrors['photo'];
             return newErrors;
         });
    };

    const handleNextStep = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Strict Validation Check
        const errors: {[key: string]: string} = {};
        if (!formData.name.trim()) errors.name = 'Nama Lengkap wajib diisi.';
        if (!formData.nik || formData.nik.length !== 16) errors.nik = 'NIK harus 16 digit.';
        if (!formData.kk || formData.kk.length !== 16) errors.kk = 'KK harus 16 digit.';
        if (!formData.dusun) errors.dusun = 'Pilih Dusun.';
        if (!formData.rt) errors.rt = 'Pilih RT.';
        if (!formData.photo) errors.photo = 'Foto anggota wajib diisi.';
        
        setValidationErrors(errors);

        if (Object.keys(errors).length > 0) {
            // Shake effect or alert could be added here
            return;
        }

        setStep(2);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const pokokDeposit = parseFloat(initialDeposits.pokok) || 0;
        const wajibDeposit = parseFloat(initialDeposits.wajib) || 0;
        
        if (wajibDeposit < WAJIB_MONTHLY_AMOUNT) {
             alert(`Setoran Wajib awal minimal ${new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(WAJIB_MONTHLY_AMOUNT)}.`);
             return;
        }
        
        const submissionData: PendingSubmissionData = {
            memberData: formData,
            initialPokokDeposit: pokokDeposit,
            initialWajibDeposit: wajibDeposit
        };

        if (paymentMethod === 'cash') {
            onSubmit(submissionData.memberData, submissionData.initialPokokDeposit, submissionData.initialWajibDeposit);
        } else {
            setPendingSubmission(submissionData);
            setPaymentModalOpen(true);
        }
    };
    
    const handlePaymentSuccess = () => {
        if (pendingSubmission) {
             onSubmit(pendingSubmission.memberData, pendingSubmission.initialPokokDeposit, pendingSubmission.initialWajibDeposit);
        }
        setPaymentModalOpen(false);
    }
    
    const handleResetPhoto = () => {
        setFormData(prev => ({ ...prev, photo: '' }));
    }

    const renderStepIndicator = () => (
        <div className="flex items-center justify-center mb-8">
            <div className={`flex flex-col items-center cursor-pointer ${step >= 1 ? 'text-primary-light' : 'text-gray-400'}`} onClick={() => step > 1 && setStep(1)}>
                <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm transition-all duration-300 border-2 ${step >= 1 ? 'bg-primary-light text-white border-primary-light' : 'border-gray-300'}`}>1</div>
                <span className="text-xs mt-1 font-medium">Data Diri</span>
            </div>
            <div className={`w-16 h-0.5 mx-2 rounded-full transition-colors duration-300 mt-[-14px] ${step >= 2 ? 'bg-primary-light' : 'bg-gray-200'}`}></div>
            <div className={`flex flex-col items-center ${step >= 2 ? 'text-primary-light' : 'text-gray-400'}`}>
                <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm transition-all duration-300 border-2 ${step >= 2 ? 'bg-primary-light text-white border-primary-light' : 'border-gray-300 bg-white'}`}>2</div>
                <span className="text-xs mt-1 font-medium">Setoran</span>
            </div>
        </div>
    );

    const renderPhotoSection = () => (
        <div className="md:col-span-1 space-y-4">
            <label className="block mb-2 font-medium text-gray-700 dark:text-gray-200">Foto Anggota <span className="text-red-500">*</span></label>
            <div className={`w-full aspect-[3/4] border-2 border-dashed rounded-xl flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-700/50 overflow-hidden relative transition-all duration-300 group ${!formData.photo ? (validationErrors.photo ? 'border-red-500 bg-red-50' : 'border-gray-300 dark:border-gray-500 hover:border-primary-light') : 'border-primary-light shadow-md'}`}>
                {formData.photo ? (
                    <>
                        <img src={formData.photo} alt="Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                             <button 
                                type="button" 
                                onClick={handleResetPhoto}
                                className="bg-red-600 text-white px-4 py-2 rounded-full font-medium shadow-lg hover:bg-red-700 transform scale-90 group-hover:scale-100 transition"
                            >
                                Hapus Foto
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="text-center p-6 text-gray-400">
                        <div className="w-16 h-16 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center mx-auto mb-3">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400 dark:text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </div>
                        <span className="text-sm font-medium">Upload atau Ambil Foto</span>
                    </div>
                )}
            </div>
            
            <div className="grid grid-cols-2 gap-3">
                <input 
                    ref={fileInputRef}
                    id="photo-upload" 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handlePhotoUpload}
                    onClick={(e) => { (e.target as HTMLInputElement).value = '' }} // Fix: allow re-selecting same file
                />
                <button 
                    type="button" 
                    onClick={() => fileInputRef.current?.click()} 
                    className="flex items-center justify-center bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-medium py-2.5 px-3 rounded-lg text-sm transition-colors border border-gray-200 dark:border-gray-600"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                    Upload
                </button>
                <button 
                    type="button" 
                    onClick={() => setShowWebcam(true)} 
                    className="flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-3 rounded-lg text-sm transition-colors shadow-sm"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Kamera
                </button>
            </div>
            {validationErrors.photo && <p className="text-red-500 text-xs text-center font-medium animate-pulse">{validationErrors.photo}</p>}
        </div>
    );

    const renderStep1 = () => (
         <form onSubmit={handleNextStep} className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {renderPhotoSection()}

                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <InputField 
                        label="Nama Lengkap" 
                        name="name" 
                        value={formData.name} 
                        onChange={handleChange} 
                        required 
                        placeholder="Sesuai KTP" 
                        className="sm:col-span-2" 
                        error={validationErrors.name}
                    />
                    
                    <InputField 
                        label="NIK (16 Digit)" 
                        name="nik" 
                        value={formData.nik} 
                        onChange={handleChange} 
                        required 
                        maxLength={16}
                        placeholder="16 digit angka"
                        error={validationErrors.nik}
                    />
                    
                    <InputField 
                        label="No. KK (16 Digit)" 
                        name="kk" 
                        value={formData.kk} 
                        onChange={handleChange} 
                        required 
                        maxLength={16}
                        placeholder="16 digit angka"
                        error={validationErrors.kk}
                    />
                    
                    <InputField label="Tempat Lahir" name="birthPlace" value={formData.birthPlace} onChange={handleChange} />
                    <InputField label="Tanggal Lahir" name="birthDate" type="date" value={formData.birthDate} onChange={handleChange} />
                     <div>
                        <label className="block mb-1 font-medium text-sm text-gray-700 dark:text-gray-300">Jenis Kelamin</label>
                        <select name="gender" value={formData.gender} onChange={handleChange} className="w-full p-2.5 border rounded-md bg-transparent dark:border-gray-600 focus:ring-2 focus:ring-primary-light outline-none transition-shadow">
                            <option>Laki-laki</option>
                            <option>Perempuan</option>
                        </select>
                    </div>
                    <InputField label="Alamat Lengkap" name="address" value={formData.address} onChange={handleChange} className="sm:col-span-2" />
                    <div>
                        <label className="block mb-1 font-medium text-sm text-gray-700 dark:text-gray-300">Dusun <span className="text-red-500">*</span></label>
                        <select name="dusun" value={formData.dusun} onChange={handleDusunChange} required className={`w-full p-2.5 border rounded-md bg-transparent dark:border-gray-600 focus:ring-2 focus:ring-primary-light outline-none transition-shadow ${validationErrors.dusun ? 'border-red-500 bg-red-50 dark:bg-red-900/10' : ''}`}>
                            <option value="">Pilih Dusun</option>
                            {dusunList.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                        </select>
                        {validationErrors.dusun && <p className="text-red-500 text-xs mt-1">{validationErrors.dusun}</p>}
                    </div>
                    <div>
                        <label className="block mb-1 font-medium text-sm text-gray-700 dark:text-gray-300">RT <span className="text-red-500">*</span></label>
                        <select name="rt" value={formData.rt} onChange={handleChange} required disabled={!formData.dusun} className={`w-full p-2.5 border rounded-md bg-transparent dark:border-gray-600 focus:ring-2 focus:ring-primary-light outline-none transition-shadow ${validationErrors.rt ? 'border-red-500 bg-red-50 dark:bg-red-900/10' : ''}`}>
                            <option value="">Pilih RT</option>
                            {formData.dusun && dusunList.find(d => d.name === formData.dusun)?.rts.map(rt => <option key={rt} value={rt}>{rt}</option>)}
                        </select>
                        {validationErrors.rt && <p className="text-red-500 text-xs mt-1">{validationErrors.rt}</p>}
                    </div>
                     <InputField 
                        label="Nomor HP" 
                        name="phone" 
                        value={formData.phone} 
                        onChange={handleChange} 
                        className="sm:col-span-2" 
                        placeholder="Contoh: 08123456789"
                        error={validationErrors.phone}
                        maxLength={15}
                     />
                     {isEditMode && (
                        <div className="sm:col-span-2 flex items-center p-3 bg-gray-50 dark:bg-gray-700/30 rounded-md border border-gray-100 dark:border-gray-700">
                            <input type="checkbox" id="isActive" name="isActive" checked={formData.isActive} onChange={handleChange} className="h-4 w-4 rounded border-gray-300 text-primary-light focus:ring-primary-light" />
                            <label htmlFor="isActive" className="ml-2 block text-sm font-medium cursor-pointer">Status Anggota Aktif</label>
                        </div>
                     )}
                </div>
            </div>
            <div className="mt-8 flex justify-end space-x-3 pt-6 border-t dark:border-gray-700">
                <button type="button" onClick={onClose} className="px-6 py-2.5 rounded-lg text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 transition-colors font-medium">Batal</button>
                <button type="submit" className="px-6 py-2.5 rounded-lg text-white bg-primary-light hover:bg-red-700 font-bold shadow-md transition-colors flex items-center">
                    Lanjut
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                </button>
            </div>
        </form>
    );

    const renderStep2 = () => (
        <form onSubmit={handleSubmit} className="animate-fade-in">
            <div className="mb-8 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900 p-5 rounded-lg flex items-start gap-4">
                <img src={formData.photo} alt="Preview" className="w-20 h-24 object-cover rounded-md shadow-sm border-2 border-white dark:border-gray-700" />
                <div className="flex-1">
                    <h3 className="font-semibold text-lg text-blue-900 dark:text-blue-300 mb-2">Konfirmasi Data Anggota</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-sm text-gray-600 dark:text-gray-300">
                        <p><span className="text-gray-500 dark:text-gray-400">Nama:</span> <span className="font-medium text-gray-900 dark:text-white">{formData.name}</span></p>
                        <p><span className="text-gray-500 dark:text-gray-400">NIK:</span> <span className="font-medium text-gray-900 dark:text-white">{formData.nik}</span></p>
                        <p><span className="text-gray-500 dark:text-gray-400">No. HP:</span> <span className="font-medium text-gray-900 dark:text-white">{formData.phone || '-'}</span></p>
                        <p><span className="text-gray-500 dark:text-gray-400">Wilayah:</span> <span className="font-medium text-gray-900 dark:text-white">{formData.dusun}, RT {formData.rt}</span></p>
                    </div>
                </div>
            </div>
            
            <h3 className="font-bold text-lg mb-4 flex items-center">
                <span className="w-1.5 h-6 bg-primary-light mr-3 rounded-full"></span>
                Setoran Awal (Wajib)
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                <div className="p-5 border rounded-xl hover:border-primary-light transition-all dark:border-gray-600 bg-white dark:bg-gray-800 shadow-sm">
                     <label className="block mb-2 font-semibold text-gray-700 dark:text-gray-300">Simpanan Pokok</label>
                     <div className="relative">
                        <span className="absolute left-3 top-2.5 text-gray-500 font-medium">Rp</span>
                        <input 
                            type="number" 
                            value={initialDeposits.pokok} 
                            onChange={e => setInitialDeposits(p => ({...p, pokok: e.target.value}))}
                            className="w-full pl-10 p-2.5 border rounded-lg bg-gray-50 dark:bg-gray-700/50 dark:border-gray-600 focus:ring-2 focus:ring-primary-light outline-none font-mono text-lg"
                            placeholder="0"
                        />
                     </div>
                     <p className="text-xs text-gray-500 mt-2 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        Dibayar sekali saat pendaftaran.
                    </p>
                </div>

                <div className="p-5 border rounded-xl hover:border-primary-light transition-all dark:border-gray-600 bg-white dark:bg-gray-800 shadow-sm">
                     <label className="block mb-2 font-semibold text-gray-700 dark:text-gray-300">Simpanan Wajib (Bulan ke-1)</label>
                     <div className="relative">
                        <span className="absolute left-3 top-2.5 text-gray-500 font-medium">Rp</span>
                        <input 
                            type="number" 
                            value={initialDeposits.wajib} 
                            onChange={e => setInitialDeposits(p => ({...p, wajib: e.target.value}))}
                            className="w-full pl-10 p-2.5 border rounded-lg bg-gray-50 dark:bg-gray-700/50 dark:border-gray-600 focus:ring-2 focus:ring-primary-light outline-none font-mono text-lg"
                            placeholder={String(WAJIB_MONTHLY_AMOUNT)}
                        />
                     </div>
                     <p className="text-xs text-green-600 mt-2 font-medium">
                        Minimal: {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(WAJIB_MONTHLY_AMOUNT)}
                     </p>
                </div>
            </div>
            
            <h3 className="font-bold text-lg mb-4 flex items-center">
                <span className="w-1.5 h-6 bg-primary-light mr-3 rounded-full"></span>
                Metode Pembayaran
            </h3>
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
                 <PaymentMethodOption value="cash" label="Tunai" icon="💵" selected={paymentMethod} setSelected={setPaymentMethod} />
                 <PaymentMethodOption value="transfer" label="Transfer Bank" icon="🏦" selected={paymentMethod} setSelected={setPaymentMethod} />
                 <PaymentMethodOption value="online" label="QRIS / E-Wallet" icon="📱" selected={paymentMethod} setSelected={setPaymentMethod} />
            </div>

            <div className="mt-8 flex justify-between items-center pt-6 border-t dark:border-gray-700">
                <button type="button" onClick={() => setStep(1)} className="px-6 py-2.5 rounded-lg text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 transition-colors font-medium">Kembali</button>
                <button type="submit" className="px-6 py-2.5 rounded-lg text-white bg-primary-light hover:bg-red-700 font-bold shadow-lg transform active:scale-95 transition-all flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Selesaikan Pendaftaran
                </button>
            </div>
        </form>
    );

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData, 0, 0);
    };

    const renderEditForm = () => (
         <form onSubmit={handleEditSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {renderPhotoSection()}
                
                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <InputField label="Nama Lengkap" name="name" value={formData.name} onChange={handleChange} required className="sm:col-span-2"/>
                    <InputField label="NIK" name="nik" value={formData.nik} onChange={handleChange} required maxLength={16} error={validationErrors.nik}/>
                    <InputField label="KK" name="kk" value={formData.kk} onChange={handleChange} required maxLength={16} error={validationErrors.kk}/>
                    <InputField label="Tempat Lahir" name="birthPlace" value={formData.birthPlace} onChange={handleChange} />
                    <InputField label="Tanggal Lahir" name="birthDate" type="date" value={formData.birthDate} onChange={handleChange} />
                     <div>
                        <label className="block mb-1 font-medium text-sm text-gray-700 dark:text-gray-300">Jenis Kelamin</label>
                        <select name="gender" value={formData.gender} onChange={handleChange} className="w-full p-2.5 border rounded-md bg-transparent dark:border-gray-600 focus:ring-2 focus:ring-primary-light outline-none"><option>Laki-laki</option><option>Perempuan</option></select>
                    </div>
                    <InputField label="Alamat Lengkap" name="address" value={formData.address} onChange={handleChange} className="sm:col-span-2" />
                    <div>
                        <label className="block mb-1 font-medium text-sm text-gray-700 dark:text-gray-300">Dusun</label>
                        <select name="dusun" value={formData.dusun} onChange={handleDusunChange} required className="w-full p-2.5 border rounded-md bg-transparent dark:border-gray-600 focus:ring-2 focus:ring-primary-light outline-none">
                            <option value="">Pilih Dusun</option>
                            {dusunList.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block mb-1 font-medium text-sm text-gray-700 dark:text-gray-300">RT</label>
                        <select name="rt" value={formData.rt} onChange={handleChange} required disabled={!formData.dusun} className="w-full p-2.5 border rounded-md bg-transparent dark:border-gray-600 focus:ring-2 focus:ring-primary-light outline-none">
                            <option value="">Pilih RT</option>
                            {formData.dusun && dusunList.find(d => d.name === formData.dusun)?.rts.map(rt => <option key={rt} value={rt}>{rt}</option>)}
                        </select>
                    </div>
                     <InputField label="Nomor HP" name="phone" value={formData.phone} onChange={handleChange} className="sm:col-span-2" error={validationErrors.phone}/>
                     <div className="sm:col-span-2 flex items-center p-3 bg-gray-50 dark:bg-gray-700/30 rounded-md border border-gray-100 dark:border-gray-700">
                        <input type="checkbox" id="isActive" name="isActive" checked={formData.isActive} onChange={handleChange} className="h-4 w-4 rounded border-gray-300 text-primary-light focus:ring-primary-light" />
                        <label htmlFor="isActive" className="ml-2 block text-sm font-medium cursor-pointer">Status Anggota Aktif</label>
                    </div>
                </div>
            </div>
            <div className="mt-8 flex justify-end space-x-3 pt-4 border-t dark:border-gray-700">
                <button type="button" onClick={onClose} className="px-6 py-2 rounded-lg text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 font-medium">Batal</button>
                <button type="submit" className="px-6 py-2 rounded-lg text-white bg-primary-light hover:bg-red-700 font-bold shadow-md">Simpan Perubahan</button>
            </div>
        </form>
    );

    return (
        <>
        <div className={`fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 transition-opacity backdrop-blur-sm ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            <div className="bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[95vh] overflow-y-auto transform transition-all">
                <div className="flex justify-between items-center mb-6 border-b dark:border-gray-700 pb-4">
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{isEditMode ? 'Edit Data Anggota' : 'Pendaftaran Anggota Baru'}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                
                {!isEditMode && !showWebcam && renderStepIndicator()}
                
                {showWebcam ? (
                    <WebcamCapture onCapture={handleWebcamCapture} onCancel={() => setShowWebcam(false)} />
                ) : (
                    isEditMode ? renderEditForm() : (step === 1 ? renderStep1() : renderStep2())
                )}
            </div>
        </div>
        {isCropModalOpen && imageToCrop && (
            <ImageCropModal 
                src={imageToCrop}
                onSave={handleSaveCrop}
                onClose={() => setCropModalOpen(false)}
            />
        )}
        {isPaymentModalOpen && pendingSubmission && (
            <PaymentGatewayModal 
                isOpen={isPaymentModalOpen}
                onClose={() => setPaymentModalOpen(false)}
                onSuccess={handlePaymentSuccess}
                method={paymentMethod as 'transfer' | 'online'}
                amount={pendingSubmission.initialPokokDeposit + pendingSubmission.initialWajibDeposit}
                memberName={pendingSubmission.memberData.name}
            />
        )}
        </>
    );
};

const InputField: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }> = ({ label, className, error, ...props }) => (
    <div className={className}>
        <label htmlFor={props.name} className="block mb-1 font-medium text-sm text-gray-700 dark:text-gray-300">
            {label} {props.required && <span className="text-red-500">*</span>}
        </label>
        <input
            id={props.name}
            {...props}
            className={`w-full p-2.5 border rounded-lg bg-transparent dark:border-gray-600 focus:ring-2 focus:ring-primary-light outline-none transition-all ${error ? 'border-red-500 focus:ring-red-500 bg-red-50 dark:bg-red-900/10' : 'border-gray-300 dark:border-gray-600'}`}
        />
        {error && <p className="text-red-500 text-xs mt-1 font-medium animate-pulse flex items-center"><span className="mr-1">⚠️</span> {error}</p>}
    </div>
);

const PaymentMethodOption: React.FC<{ value: string; label: string; icon: string; selected: string; setSelected: (value: string) => void }> = ({ value, label, icon, selected, setSelected }) => (
    <button
        type="button"
        onClick={() => setSelected(value)}
        className={`flex-1 p-4 border rounded-xl text-center font-semibold transition-all duration-200 transform ${
            selected === value
                ? 'bg-primary-light text-white border-primary-light shadow-lg scale-105'
                : 'bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:shadow-md'
        }`}
    >
        <span className="text-3xl block mb-2">{icon}</span>
        <span className="text-sm">{label}</span>
    </button>
);


export default MemberFormModal;
