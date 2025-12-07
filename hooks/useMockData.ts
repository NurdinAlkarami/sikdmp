import { useState, useCallback, useEffect } from 'react';
import { Member, SavingsAccount, Dusun, Transaction, SavingsProduct, BankAccount, QrisSettings, GeneralTransaction, Account, BusinessUnit, Employee, LoanProduct, LoanAccount, PaymentInstallment } from '../types';
import { initialMembers, initialDusun, initialSavingsAccounts, initialSavingsProducts, initialGeneralLedger, initialChartOfAccounts, initialBusinessUnits, initialEmployees, initialLoanProducts, initialLoanAccounts } from '../services/mockData';

const generateMemberNumber = (members: Member[]): string => {
    const lastMember = members.length > 0
        ? members.reduce((latest, current) =>
            latest.memberNumber > current.memberNumber ? latest : current
          )
        : { memberNumber: '520102200300000' };

    const prefix = `5201022003`; // Kode Baku
    const lastSequence = parseInt(lastMember.memberNumber.slice(-5));
    const newSequence = (lastSequence + 1).toString().padStart(5, '0');
    return `${prefix}${newSequence}`;
};

const defaultLogo = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5IDYiIHdpZHRoPSIzNiIgaGVpZ2h0PSIyNCI+CiAgPHJlY3QgZmlsbD0iI0U1MzkzNSIgd2lkdGg9IjkiIGhlaWdodD0iMyIvPgogIDxyZWN0IGZpbGw9IiNGRkZGRkYiIHk9IjMiIHdpZHRoPSI5IiBoZWlnaHQ9IjMiLz4KPC9zdmc+';

export const SIMPANAN_POKOK_ID = 'SP01';
export const SIMPANAN_WAJIB_ID = 'SP02';

const LOCAL_STORAGE_KEY = 'siKDMP_data_v3';

const defaultState = {
    members: initialMembers,
    savingsAccounts: initialSavingsAccounts,
    savingsProducts: initialSavingsProducts,
    loanProducts: initialLoanProducts,
    loanAccounts: initialLoanAccounts,
    generalLedger: initialGeneralLedger,
    chartOfAccounts: initialChartOfAccounts,
    businessUnits: initialBusinessUnits,
    employees: initialEmployees,
    dusunList: initialDusun,
    user: { 
        name: 'Admin Koperasi', 
        email: 'admin@sikdmp.id',
        photo: 'https://picsum.photos/seed/admin/100/100'
    },
    settings: {
        logo: defaultLogo,
        cooperativeName: 'Koperasi Desa Merah Putih',
        cooperativeAcronym: 'siKDMP'
    },
    paymentSettings: {
        bankAccounts: [
            { id: 'BA1', bankName: 'Bank Syariah Indonesia (BSI)', accountHolder: 'Koperasi Desa Merah Putih', accountNumber: '77081234567890' }
        ],
        qris: {
            imageUrl: '',
            providerText: 'Didukung oleh: Dana, GoPay, OVO, ShopeePay, dll.'
        }
    }
};

export const useMockData = () => {
    const [data, setData] = useState(() => {
        try {
            const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                // Basic validation to ensure essential data exists
                if (parsed.members && parsed.settings && parsed.generalLedger && parsed.chartOfAccounts) {
                    return parsed;
                }
            }
        } catch (error) {
            console.error("Failed to load or parse data from localStorage", error);
        }
        return defaultState;
    });

    useEffect(() => {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
    }, [data]);

    const { members, savingsAccounts, savingsProducts, dusunList, user, settings, paymentSettings, generalLedger, chartOfAccounts, businessUnits, employees, loanProducts, loanAccounts } = data;

    const getPokokTargetAmount = useCallback(() => {
        return savingsProducts.find(p => p.id === SIMPANAN_POKOK_ID)?.amount || 0;
    }, [savingsProducts]);

    const getWajibMonthlyAmount = useCallback(() => {
        return savingsProducts.find(p => p.id === SIMPANAN_WAJIB_ID)?.amount || 0;
    }, [savingsProducts]);

    const addMember = useCallback((
        newMemberData: Omit<Member, 'id' | 'memberNumber' | 'joinDate' | 'isActive'>,
        initialPokokDeposit: number,
        initialWajibDeposit: number
    ) => {
        if (members.some(m => m.nik === newMemberData.nik)) {
            alert('NIK sudah terdaftar. Silakan gunakan NIK yang lain.');
            return false;
        }
        if (members.some(m => m.kk === newMemberData.kk)) {
            alert('Nomor KK sudah terdaftar. Silakan gunakan nomor KK yang lain.');
            return false;
        }

        const newMember: Member = {
            id: `M${Date.now()}`,
            memberNumber: generateMemberNumber(members),
            joinDate: new Date().toISOString().split('T')[0],
            isActive: true,
            ...newMemberData,
        };

        const joinDate = new Date(newMember.joinDate);
        const firstWajibMonth = `${joinDate.getFullYear()}-${(joinDate.getMonth() + 1).toString().padStart(2, '0')}`;

        const pokoTransaction: Transaction[] = [];
        if (initialPokokDeposit > 0) {
            pokoTransaction.push({
                id: `T${Date.now()}-P`, date: new Date().toISOString(), type: 'deposit',
                amount: initialPokokDeposit, officer: 'Admin Sistem', balanceAfter: initialPokokDeposit,
                notes: 'Setoran Awal Pokok'
            });
        }
        const newPokokAccount: SavingsAccount = {
            memberId: newMember.id, productId: SIMPANAN_POKOK_ID, balance: initialPokokDeposit,
            transactions: pokoTransaction, targetAmount: getPokokTargetAmount(),
        };

        const wajibTransaction: Transaction[] = [];
        const paidMonths: string[] = [];
        if (initialWajibDeposit > 0) {
            wajibTransaction.push({
                id: `T${Date.now()}-W`, date: new Date().toISOString(), type: 'deposit',
                amount: initialWajibDeposit, officer: 'Admin Sistem', balanceAfter: initialWajibDeposit,
                notes: `Iuran Wajib Awal`
            });
            paidMonths.push(firstWajibMonth);
        }
        const newWajibAccount: SavingsAccount = {
            memberId: newMember.id, productId: SIMPANAN_WAJIB_ID, balance: initialWajibDeposit,
            transactions: wajibTransaction, paidMonths: paidMonths,
        };

        setData(prev => ({
            ...prev,
            members: [...prev.members, newMember],
            savingsAccounts: [...prev.savingsAccounts, newPokokAccount, newWajibAccount]
        }));

        return true;
    }, [members, getPokokTargetAmount]);

    const updateMember = useCallback((updatedMember: Member) => {
        if (members.some(m => m.id !== updatedMember.id && m.nik === updatedMember.nik)) {
            alert('NIK sudah terdaftar untuk anggota lain.');
            return;
        }
        if (members.some(m => m.id !== updatedMember.id && m.kk === updatedMember.kk)) {
            alert('Nomor KK sudah terdaftar untuk anggota lain.');
            return;
        }
        setData(prev => ({ ...prev, members: prev.members.map(member => member.id === updatedMember.id ? updatedMember : member) }));
    }, [members]);

    const deleteMember = useCallback((memberId: string) => {
        setData(prev => ({
            ...prev,
            members: prev.members.filter(m => m.id !== memberId),
            savingsAccounts: prev.savingsAccounts.filter(acc => acc.memberId !== memberId)
        }));
    }, []);

    const deleteMultipleMembers = useCallback((memberIds: string[]) => {
        const idSet = new Set(memberIds);
        setData(prev => ({
            ...prev,
            members: prev.members.filter(m => !idSet.has(m.id)),
            savingsAccounts: prev.savingsAccounts.filter(acc => !idSet.has(acc.memberId))
        }));
    }, []);

    const updateMultipleMembersStatus = useCallback((memberIds: string[], isActive: boolean) => {
        const idSet = new Set(memberIds);
        setData(prev => ({
            ...prev,
            members: prev.members.map(member => idSet.has(member.id) ? { ...member, isActive } : member)
        }));
    }, []);
    
    const importMembers = useCallback((membersToImport: any[]) => {
        const results = { succeeded: 0, failed: 0, errors: [] as string[] };

        // Create a temporary copy of current data to perform checks and modifications
        let tempMembers = [...members];
        let tempSavingsAccounts = [...savingsAccounts];
        
        const niksInBatch = new Set();
        const kksInBatch = new Set();
        
        membersToImport.forEach((memberData, index) => {
            const rowNum = index + 2; // CSV row number (header is 1)

            const { nik, kk, name, dusun, rt } = memberData;
            if (!nik || !kk || !name || !dusun || !rt) {
                results.failed++;
                results.errors.push(`Baris ${rowNum}: Data tidak lengkap (nik, kk, name, dusun, rt wajib diisi).`);
                return;
            }

            if (tempMembers.some(m => m.nik === nik) || niksInBatch.has(nik)) {
                results.failed++;
                results.errors.push(`Baris ${rowNum}: NIK ${nik} sudah terdaftar atau duplikat dalam file.`);
                return;
            }
            niksInBatch.add(nik);
            
            if (tempMembers.some(m => m.kk === kk) || kksInBatch.has(kk)) {
                results.failed++;
                results.errors.push(`Baris ${rowNum}: KK ${kk} sudah terdaftar atau duplikat dalam file.`);
                return;
            }
            kksInBatch.add(kk);

            const newMember: Member = {
                id: `M${Date.now() + index}`,
                memberNumber: generateMemberNumber(tempMembers),
                joinDate: new Date().toISOString().split('T')[0],
                isActive: true,
                photo: '', // Imported members have no photo by default
                ...memberData,
            };

            const initialPokokDeposit = parseFloat(memberData.pokok) || 0;
            const initialWajibDeposit = parseFloat(memberData.wajib) || 0;
            const joinDate = new Date(newMember.joinDate);
            const firstWajibMonth = `${joinDate.getFullYear()}-${(joinDate.getMonth() + 1).toString().padStart(2, '0')}`;
            
            const pokoTransaction: Transaction[] = initialPokokDeposit > 0 ? [{ id: `T${Date.now() + index}-P`, date: new Date().toISOString(), type: 'deposit', amount: initialPokokDeposit, officer: 'Import Sistem', balanceAfter: initialPokokDeposit, notes: 'Setoran Pokok via Import' }] : [];
            const newPokokAccount: SavingsAccount = { memberId: newMember.id, productId: SIMPANAN_POKOK_ID, balance: initialPokokDeposit, transactions: pokoTransaction, targetAmount: getPokokTargetAmount() };
            
            const wajibTransaction: Transaction[] = initialWajibDeposit > 0 ? [{ id: `T${Date.now() + index}-W`, date: new Date().toISOString(), type: 'deposit', amount: initialWajibDeposit, officer: 'Import Sistem', balanceAfter: initialWajibDeposit, notes: `Iuran Wajib via Import` }] : [];
            const paidMonths: string[] = initialWajibDeposit > 0 ? [firstWajibMonth] : [];
            const newWajibAccount: SavingsAccount = { memberId: newMember.id, productId: SIMPANAN_WAJIB_ID, balance: initialWajibDeposit, transactions: wajibTransaction, paidMonths: paidMonths };
            
            tempMembers.push(newMember);
            tempSavingsAccounts.push(newPokokAccount, newWajibAccount);
            results.succeeded++;
        });

        if (results.succeeded > 0) {
            setData(prev => ({
                ...prev,
                members: tempMembers,
                savingsAccounts: tempSavingsAccounts
            }));
        }

        return results;
    }, [members, savingsAccounts, getPokokTargetAmount]);


    const addTransaction = useCallback((memberId: string, productId: string, type: 'deposit' | 'withdrawal', amount: number) => {
        let latestTransaction: Transaction | undefined = undefined;
        let success = true;

        setData(prev => {
            const newAccounts = prev.savingsAccounts.map(account => {
                if (account.memberId === memberId && account.productId === productId) {
                    if (productId === SIMPANAN_POKOK_ID && type === 'deposit') {
                        const targetAmount = getPokokTargetAmount();
                        const remaining = (account.targetAmount || targetAmount) - account.balance;
                        if (amount > remaining) {
                            alert(`Jumlah setoran melebihi sisa tagihan. Sisa: ${remaining.toLocaleString()}`);
                            success = false;
                            return account;
                        }
                    }

                    const newBalance = type === 'deposit' ? account.balance + amount : account.balance - amount;
                    if (newBalance < 0) {
                        alert("Saldo tidak mencukupi untuk penarikan.");
                        success = false;
                        return account;
                    }
                    const newTransaction: Transaction = {
                        id: `T${Date.now()}`, date: new Date().toISOString(), type, amount,
                        officer: 'Admin Kasir', balanceAfter: newBalance,
                    };
                    latestTransaction = newTransaction;
                    return { ...account, balance: newBalance, transactions: [...account.transactions, newTransaction] };
                }
                return account;
            });
            if (!success) return prev;
            return { ...prev, savingsAccounts: newAccounts };
        });
        return success ? latestTransaction : undefined;
    }, [getPokokTargetAmount]);
    
    const payMultipleMandatoryMonths = useCallback((memberId: string, months: string[]) => {
        const totalAmount = months.length * getWajibMonthlyAmount();
        let latestTransaction: Transaction | null = null;
        setData(prev => {
            const newAccounts = prev.savingsAccounts.map(account => {
                if (account.memberId === memberId && account.productId === SIMPANAN_WAJIB_ID) {
                    const newBalance = account.balance + totalAmount;
                    const newTransaction: Transaction = {
                        id: `T${Date.now()}`, date: new Date().toISOString(), type: 'deposit', amount: totalAmount,
                        officer: 'Admin Kasir', balanceAfter: newBalance, notes: `Pembayaran iuran untuk ${months.length} bulan.`
                    };
                    latestTransaction = newTransaction;
                    const newPaidMonths = [...(account.paidMonths || []), ...months].sort();
                    return { ...account, balance: newBalance, transactions: [...account.transactions, newTransaction], paidMonths: newPaidMonths };
                }
                return account;
            });
            return { ...prev, savingsAccounts: newAccounts };
        });
        return latestTransaction;
    }, [getWajibMonthlyAmount]);

    const addDusun = useCallback((name: string) => {
        if (dusunList.some(d => d.name.toLowerCase() === name.toLowerCase())) {
            alert('Nama dusun sudah ada.');
            return false;
        }
        const newDusun: Dusun = { id: `D${Date.now()}`, name, rts: [] };
        setData(prev => ({ ...prev, dusunList: [...prev.dusunList, newDusun] }));
        return true;
    }, [dusunList]);

    const updateDusun = useCallback((dusunId: string, newName: string) => {
        if (dusunList.some(d => d.name.toLowerCase() === newName.toLowerCase() && d.id !== dusunId)) {
            alert('Nama dusun sudah ada.');
            return false;
        }
        const oldName = dusunList.find(d => d.id === dusunId)?.name;
        setData(prev => ({
            ...prev,
            dusunList: prev.dusunList.map(d => d.id === dusunId ? { ...d, name: newName } : d),
            members: oldName ? prev.members.map(m => m.dusun === oldName ? { ...m, dusun: newName } : m) : prev.members
        }));
        return true;
    }, [dusunList]);

    const deleteDusun = useCallback((dusunId: string) => {
        const dusunToDelete = dusunList.find(d => d.id === dusunId);
        if (!dusunToDelete) return false;
        if (members.some(m => m.dusun === dusunToDelete.name)) {
            alert(`Dusun "${dusunToDelete.name}" tidak dapat dihapus karena masih ada anggota yang terdaftar di wilayah tersebut.`);
            return false;
        }
        setData(prev => ({ ...prev, dusunList: prev.dusunList.filter(d => d.id !== dusunId) }));
        return true;
    }, [dusunList, members]);

    const addRt = useCallback((dusunId: string, rtName: string) => {
        setData(prev => ({
            ...prev,
            dusunList: prev.dusunList.map(dusun => {
                if (dusun.id === dusunId) {
                    if (dusun.rts.includes(rtName)) {
                        alert(`RT ${rtName} sudah ada di Dusun ${dusun.name}.`);
                        return dusun;
                    }
                    return { ...dusun, rts: [...dusun.rts, rtName].sort() };
                }
                return dusun;
            })
        }));
    }, []);

    const updateUserProfile = useCallback((name: string, email: string, photo: string) => {
        setData(prev => ({ ...prev, user: { name, email, photo } }));
        return true;
    }, []);

    const updateGeneralSettings = useCallback((name: string, acronym: string, logo: string) => {
        setData(prev => ({ ...prev, settings: { cooperativeName: name, cooperativeAcronym: acronym, logo: logo } }));
        return true;
    }, []);

    const changePassword = useCallback((currentPassword: string, newPassword: string) => {
        if (currentPassword !== 'admin123') { // Mock current password
            alert('Password saat ini salah.');
            return false;
        }
        alert('Password berhasil diubah.');
        return true;
    }, []);

    const addSavingsProduct = useCallback((name: string) => {
        if (savingsProducts.some(p => p.name.toLowerCase() === name.toLowerCase())) {
            alert('Jenis simpanan dengan nama tersebut sudah ada.');
            return false;
        }
        const newProduct: SavingsProduct = { id: `SP${Date.now()}`, name };
        setData(prev => ({ ...prev, savingsProducts: [...prev.savingsProducts, newProduct] }));
        return true;
    }, [savingsProducts]);

    const updateSavingsProduct = useCallback((id: string, newName: string) => {
        const product = savingsProducts.find(p => p.id === id);
        if (product?.isFixed) {
            alert('Produk simpanan baku tidak dapat diubah namanya.');
            return false;
        }
        if (savingsProducts.some(p => p.id !== id && p.name.toLowerCase() === newName.toLowerCase())) {
            alert('Jenis simpanan dengan nama tersebut sudah ada.');
            return false;
        }
        setData(prev => ({ ...prev, savingsProducts: prev.savingsProducts.map(p => p.id === id ? { ...p, name: newName } : p) }));
        return true;
    }, [savingsProducts]);

    const updateSavingsProductAmount = useCallback((id: string, newAmount: number) => {
        setData(prev => {
            const newProducts = prev.savingsProducts.map(p => p.id === id ? { ...p, amount: newAmount } : p);
            let newAccounts = prev.savingsAccounts;
            if (id === SIMPANAN_POKOK_ID) {
                newAccounts = prev.savingsAccounts.map(acc => acc.productId === SIMPANAN_POKOK_ID ? { ...acc, targetAmount: newAmount } : acc);
            }
            return { ...prev, savingsProducts: newProducts, savingsAccounts: newAccounts };
        });
        return true;
    }, []);

    const deleteSavingsProduct = useCallback((id: string) => {
        const product = savingsProducts.find(p => p.id === id);
        if (product?.isFixed) {
            alert('Produk simpanan baku tidak dapat dihapus.');
            return false;
        }
        if (savingsAccounts.some(acc => acc.productId === id)) {
            alert('Jenis simpanan ini tidak dapat dihapus karena masih digunakan oleh anggota.');
            return false;
        }
        setData(prev => ({ ...prev, savingsProducts: prev.savingsProducts.filter(p => p.id !== id) }));
        return true;
    }, [savingsProducts, savingsAccounts]);

    const addSavingsAccount = useCallback((memberId: string, productId: string, initialDeposit: number) => {
        const newTransaction: Transaction = {
            id: `T${Date.now()}`, date: new Date().toISOString(), type: 'deposit',
            amount: initialDeposit, officer: 'Admin Sistem', balanceAfter: initialDeposit,
        };
        const newAccount: SavingsAccount = { memberId, productId, balance: initialDeposit, transactions: [newTransaction] };
        setData(prev => ({ ...prev, savingsAccounts: [...prev.savingsAccounts, newAccount] }));
        return newTransaction;
    }, []);

    const addBankAccount = useCallback((account: Omit<BankAccount, 'id'>) => {
        const newAccount = { ...account, id: `BA${Date.now()}` };
        setData(prev => ({ ...prev, paymentSettings: { ...prev.paymentSettings, bankAccounts: [...prev.paymentSettings.bankAccounts, newAccount] } }));
        return true;
    }, []);

    const updateBankAccount = useCallback((updatedAccount: BankAccount) => {
        setData(prev => ({ ...prev, paymentSettings: { ...prev.paymentSettings, bankAccounts: prev.paymentSettings.bankAccounts.map(acc => acc.id === updatedAccount.id ? updatedAccount : acc) } }));
        return true;
    }, []);

    const deleteBankAccount = useCallback((accountId: string) => {
        setData(prev => ({ ...prev, paymentSettings: { ...prev.paymentSettings, bankAccounts: prev.paymentSettings.bankAccounts.filter(acc => acc.id !== accountId) } }));
        return true;
    }, []);

    const updateQris = useCallback((newQris: QrisSettings) => {
        setData(prev => ({ ...prev, paymentSettings: { ...prev.paymentSettings, qris: newQris } }));
        return true;
    }, []);
    
    const addGeneralTransaction = useCallback((transaction: Omit<GeneralTransaction, 'id' | 'date'>) => {
        const newTransaction: GeneralTransaction = {
            ...transaction,
            id: `GT${Date.now()}`,
            date: new Date().toISOString(),
        };
        setData(prev => ({...prev, generalLedger: [...prev.generalLedger, newTransaction]}));
        return newTransaction;
    }, []);
    
    // --- Business Unit CRUD ---
    const addBusinessUnit = useCallback((unit: Omit<BusinessUnit, 'id'>) => {
        if (businessUnits.some(u => u.name.toLowerCase() === unit.name.toLowerCase())) {
            alert('Unit usaha dengan nama tersebut sudah ada.');
            return false;
        }
        const newUnit = { ...unit, id: `BU${Date.now()}`};
        setData(prev => ({...prev, businessUnits: [...prev.businessUnits, newUnit]}));
        return true;
    }, [businessUnits]);

    const updateBusinessUnit = useCallback((updatedUnit: BusinessUnit) => {
        if (businessUnits.some(u => u.id !== updatedUnit.id && u.name.toLowerCase() === updatedUnit.name.toLowerCase())) {
            alert('Unit usaha dengan nama tersebut sudah ada.');
            return false;
        }
        setData(prev => ({...prev, businessUnits: prev.businessUnits.map(u => u.id === updatedUnit.id ? updatedUnit : u)}));
        return true;
    }, [businessUnits]);
    
    const deleteBusinessUnit = useCallback((unitId: string) => {
        if (generalLedger.some(t => t.businessUnitId === unitId)) {
            alert('Unit usaha ini tidak dapat dihapus karena memiliki riwayat transaksi.');
            return false;
        }
        if (employees.some(e => e.businessUnitId === unitId)) {
            alert('Unit usaha ini tidak dapat dihapus karena masih memiliki karyawan terdaftar.');
            return false;
        }
        setData(prev => ({...prev, businessUnits: prev.businessUnits.filter(u => u.id !== unitId)}));
        return true;
    }, [generalLedger, employees]);

    // --- Employee CRUD ---
    const addEmployee = useCallback((employee: Omit<Employee, 'id'>) => {
        const newEmployee = { ...employee, id: `E${Date.now()}` };
        setData(prev => ({ ...prev, employees: [...prev.employees, newEmployee] }));
        return true;
    }, []);

    const updateEmployee = useCallback((updatedEmployee: Employee) => {
        setData(prev => ({ ...prev, employees: prev.employees.map(e => e.id === updatedEmployee.id ? updatedEmployee : e) }));
        return true;
    }, []);

    const deleteEmployee = useCallback((employeeId: string) => {
        setData(prev => ({ ...prev, employees: prev.employees.filter(e => e.id !== employeeId) }));
        return true;
    }, []);

    // --- Loan Management ---
    const addLoanAccount = useCallback((memberId: string, productId: string, principal: number) => {
        const product = loanProducts.find(p => p.id === productId);
        if (!product) {
            alert('Produk pinjaman tidak ditemukan.');
            return false;
        }
        if (principal > product.maxAmount) {
            alert(`Jumlah pinjaman melebihi batas maksimal produk (${product.maxAmount.toLocaleString()}).`);
            return false;
        }

        const startDate = new Date();
        const monthlyInterestRate = product.interestRate / 12 / 100;
        const monthlyPrincipal = principal / product.tenor;

        const installments: PaymentInstallment[] = [];
        for (let i = 1; i <= product.tenor; i++) {
            const interest = principal * monthlyInterestRate; // Flat interest
            installments.push({
                installmentNumber: i,
                dueDate: new Date(startDate.getFullYear(), startDate.getMonth() + i, startDate.getDate()).toISOString(),
                principal: monthlyPrincipal,
                interest: interest,
                total: monthlyPrincipal + interest,
                status: 'Belum Lunas',
            });
        }

        const newLoan: LoanAccount = {
            id: `LA${Date.now()}`,
            memberId,
            productId,
            principal,
            startDate: startDate.toISOString(),
            remainingPrincipal: principal,
            installments,
        };

        const disbursementTransaction: Omit<GeneralTransaction, 'id' | 'date'> = {
            description: `Pencairan pinjaman ${product.name} untuk anggota ${members.find(m => m.id === memberId)?.name}`,
            entries: [
                { accountCode: '1-1030', debit: principal, credit: 0 }, // Piutang Pinjaman
                { accountCode: '1-1010', debit: 0, credit: principal - product.adminFee }, // Kas
                { accountCode: '4-1020', debit: 0, credit: product.adminFee } // Pendapatan Adm
            ]
        };
        
        const newGeneralLedger = [...generalLedger, { ...disbursementTransaction, id: `GT${Date.now()}`, date: new Date().toISOString() }];

        setData(prev => ({
            ...prev,
            loanAccounts: [...prev.loanAccounts, newLoan],
            generalLedger: newGeneralLedger
        }));

        return true;
    }, [loanProducts, members, generalLedger]);

    const addLoanPayment = useCallback((loanId: string, installmentNumber: number) => {
        let paymentTransaction: Transaction | null = null;
        let success = false;
        
        setData(prev => {
            let updatedLoan: LoanAccount | null = null;
            const newLoanAccounts = prev.loanAccounts.map(loan => {
                if (loan.id === loanId) {
                    const installment = loan.installments.find(i => i.installmentNumber === installmentNumber);
                    if (!installment || installment.status === 'Lunas') {
                        return loan;
                    }

                    const newInstallments = loan.installments.map(i => 
                        i.installmentNumber === installmentNumber 
                        ? { ...i, status: 'Lunas' as 'Lunas', paymentDate: new Date().toISOString() } 
                        : i
                    );
                    
                    const newRemainingPrincipal = loan.remainingPrincipal - installment.principal;
                    
                    const paymentJournal: Omit<GeneralTransaction, 'id'|'date'> = {
                        description: `Pembayaran angsuran ke-${installmentNumber} pinjaman a/n ${members.find(m => m.id === loan.memberId)?.name}`,
                        entries: [
                            { accountCode: '1-1010', debit: installment.total, credit: 0 }, // Kas
                            { accountCode: '1-1030', debit: 0, credit: installment.principal }, // Piutang Pinjaman
                            { accountCode: '4-1010', debit: 0, credit: installment.interest }, // Pendapatan Jasa Pinjaman
                        ]
                    };

                    paymentTransaction = {
                        id: `T${Date.now()}-L`,
                        date: new Date().toISOString(),
                        type: 'deposit',
                        amount: installment.total,
                        officer: 'Admin Sistem',
                        balanceAfter: newRemainingPrincipal,
                        notes: `Angsuran ke-${installmentNumber}`
                    };

                    updatedLoan = { ...loan, remainingPrincipal: newRemainingPrincipal, installments: newInstallments };
                    
                    // Directly create the new general ledger entry here
                    const newGeneralLedgerEntry: GeneralTransaction = { ...paymentJournal, id: `GT${Date.now()}`, date: new Date().toISOString() };
                    // We need to update generalLedger along with loanAccounts
                    setData(d => ({...d, generalLedger: [...d.generalLedger, newGeneralLedgerEntry]}));
                    
                    success = true;
                    return updatedLoan;
                }
                return loan;
            });

            if (!success) return prev;

            // This part is tricky because of the nested setData. Let's simplify.
            // The journal is already added inside the map. So we just need to return the new accounts.
            return { ...prev, loanAccounts: newLoanAccounts };
        });

        return success ? paymentTransaction : null;
    }, [members]);
    
    const totalLoans = loanAccounts.reduce((sum, acc) => sum + acc.remainingPrincipal, 0);


    const getFinancialReport = useCallback((startDate: Date, endDate: Date) => {
        const periodTransactions = generalLedger.filter(t => {
            const tDate = new Date(t.date);
            return tDate >= startDate && tDate <= endDate;
        });

        const accountBalances = new Map<string, number>();
        chartOfAccounts.forEach(acc => accountBalances.set(acc.code, 0));

        generalLedger.forEach(trx => {
             const trxDate = new Date(trx.date);
             if (trxDate <= endDate) { // Calculate balances up to the end date
                 trx.entries.forEach(entry => {
                    const account = chartOfAccounts.find(a => a.code === entry.accountCode);
                    if (account) {
                        const currentBalance = accountBalances.get(entry.accountCode) || 0;
                        if (account.normalBalance === 'Debit') {
                            accountBalances.set(entry.accountCode, currentBalance + entry.debit - entry.credit);
                        } else { // Credit
                            accountBalances.set(entry.accountCode, currentBalance + entry.credit - entry.debit);
                        }
                    }
                });
             }
        });

        const getBalance = (accountCode: string) => accountBalances.get(accountCode) || 0;
        
        const periodSHU = Array.from(accountBalances.entries())
            .reduce((sum, [code, balance]) => {
                const account = chartOfAccounts.find(a => a.code === code);
                if (account?.type === 'Revenue') return sum + balance;
                if (account?.type === 'Expense') return sum - balance;
                return sum;
            }, 0);

        const revenueByUnit: { unitId: string, unitName: string, total: number }[] = [];
        businessUnits.forEach(unit => {
            const unitRevenue = periodTransactions
                .filter(t => t.businessUnitId === unit.id)
                .reduce((sum, t) => {
                    const revenueEntry = t.entries.find(e => e.accountCode.startsWith('4') && e.credit > 0);
                    return sum + (revenueEntry?.credit || 0);
                }, 0);
            if (unitRevenue > 0) {
                 revenueByUnit.push({ unitId: unit.id, unitName: unit.name, total: unitRevenue });
            }
        });

        const membersAtStart = members.filter(m => new Date(m.joinDate) < startDate).length;
        const membersJoined = members.filter(m => {
            const jDate = new Date(m.joinDate);
            return jDate >= startDate && jDate <= endDate;
        }).length;
        const membersLeft = 0; // Mocked
        const membersAtEnd = membersAtStart + membersJoined - membersLeft;

        const totalSavings = savingsAccounts.reduce((sum, acc) => sum + acc.balance, 0);
        const simpananPokok = savingsAccounts.filter(a => a.productId === SIMPANAN_POKOK_ID).reduce((sum, acc) => sum + acc.balance, 0);
        const simpananWajib = savingsAccounts.filter(a => a.productId === SIMPANAN_WAJIB_ID).reduce((sum, acc) => sum + acc.balance, 0);
        const simpananSukarela = totalSavings - simpananPokok - simpananWajib;
        const dynamicTotalLoans = loanAccounts.reduce((sum, acc) => sum + acc.remainingPrincipal, 0);

        return {
            period: {
                start: startDate.toLocaleDateString('id-ID', { dateStyle: 'long' }),
                end: endDate.toLocaleDateString('id-ID', { dateStyle: 'long' }),
            },
            membership: {
                start: membersAtStart, joined: membersJoined, left: membersLeft, end: membersAtEnd,
            },
            balanceSheet: {
                assets: {
                    cashAndBank: getBalance('1-1010'),
                    loansReceivable: dynamicTotalLoans,
                    total: getBalance('1-1010') + dynamicTotalLoans,
                },
                liabilitiesAndEquity: {
                    principalSavings: simpananPokok,
                    mandatorySavings: simpananWajib,
                    voluntarySavings: simpananSukarela,
                    periodSHU: periodSHU,
                    total: totalSavings + periodSHU, // Simplified
                }
            },
            incomeStatement: {
                income: {
                    total: Array.from(accountBalances.entries()).filter(([code]) => code.startsWith('4')).reduce((sum, [, balance]) => sum + balance, 0),
                    byUnit: revenueByUnit,
                },
                expense: {
                    transactions: periodTransactions.filter(t => t.entries.some(e => e.accountCode.startsWith('5'))),
                    total: Array.from(accountBalances.entries()).filter(([code]) => code.startsWith('5')).reduce((sum, [, balance]) => sum + balance, 0),
                },
                shu: periodSHU,
            }
        };
    }, [generalLedger, members, savingsAccounts, chartOfAccounts, businessUnits, loanAccounts]);
    
    const shuThisMonth = useCallback(() => {
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth(), 1);
        const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        const report = getFinancialReport(start, end);
        return report?.incomeStatement.shu || 0;
    }, [getFinancialReport]);


    return {
        members, savingsAccounts, savingsProducts, dusunList, user, settings, paymentSettings, generalLedger, chartOfAccounts, businessUnits, employees, loanProducts, loanAccounts,
        getPokokTargetAmount, getWajibMonthlyAmount,
        addMember, updateMember, deleteMember, deleteMultipleMembers, updateMultipleMembersStatus, importMembers,
        getMemberById: useCallback((id: string) => members.find(m => m.id === id), [members]),
        getSavingsByMemberId: useCallback((memberId: string) => savingsAccounts.filter(sa => sa.memberId === memberId), [savingsAccounts]),
        getLoanAccountsByMemberId: useCallback((memberId: string) => loanAccounts.filter(la => la.memberId === memberId), [loanAccounts]),
        getPrincipalSavingsStatus: useCallback((memberId: string) => {
            const principalAccount = savingsAccounts.find(acc => acc.memberId === memberId && acc.productId === SIMPANAN_POKOK_ID);
            const targetAmount = getPokokTargetAmount();
            return principalAccount ? { paid: principalAccount.balance, target: principalAccount.targetAmount || targetAmount } : { paid: 0, target: targetAmount };
        }, [savingsAccounts, getPokokTargetAmount]),
        addTransaction, payMultipleMandatoryMonths, addSavingsAccount,
        addDusun, updateDusun, deleteDusun, addRt,
        addSavingsProduct, updateSavingsProduct, updateSavingsProductAmount, deleteSavingsProduct,
        updateUserProfile, changePassword, updateGeneralSettings,
        addBankAccount, updateBankAccount, deleteBankAccount, updateQris,
        addGeneralTransaction, getFinancialReport,
        addBusinessUnit, updateBusinessUnit, deleteBusinessUnit,
        addEmployee, updateEmployee, deleteEmployee,
        addLoanAccount, addLoanPayment,
        summary: {
            totalMembers: members.length,
            activeMembers: members.filter(m => m.isActive).length,
            totalSavings: savingsAccounts.reduce((sum, acc) => sum + acc.balance, 0),
            totalLoans: totalLoans,
            shu: shuThisMonth(),
        }
    };
};