import { Member, Dusun, SavingsAccount, SavingsProduct, GeneralTransaction, Account, BusinessUnit, Employee, LoanProduct, LoanAccount, PaymentInstallment } from '../types';

export const initialSavingsProducts: SavingsProduct[] = [
    { id: 'SP01', name: 'Simpanan Pokok', isFixed: true, amount: 200000 },
    { id: 'SP02', name: 'Simpanan Wajib', isFixed: true, amount: 10000 },
    { id: 'SP03', name: 'Simpanan Sukarela' },
];

export const initialLoanProducts: LoanProduct[] = [
    { id: 'LP01', name: 'Pinjaman Modal Usaha', interestRate: 12, tenor: 12, adminFee: 50000, maxAmount: 10000000 },
    { id: 'LP02', name: 'Pinjaman Konsumtif', interestRate: 18, tenor: 6, adminFee: 25000, maxAmount: 5000000 },
    { id: 'LP03', name: 'Pinjaman Pendidikan', interestRate: 9, tenor: 24, adminFee: 10000, maxAmount: 15000000 },
];

export const initialChartOfAccounts: Account[] = [
    // Aset
    { code: '1-1010', name: 'Kas', type: 'Asset', normalBalance: 'Debit' },
    { code: '1-1020', name: 'Bank', type: 'Asset', normalBalance: 'Debit' },
    { code: '1-1030', name: 'Piutang Pinjaman', type: 'Asset', normalBalance: 'Debit' },
    { code: '1-1040', name: 'Perlengkapan Kantor', type: 'Asset', normalBalance: 'Debit' },
    // Kewajiban
    { code: '2-1010', name: 'Utang Usaha', type: 'Liability', normalBalance: 'Credit' },
    // Ekuitas
    { code: '3-1010', name: 'Simpanan Pokok', type: 'Equity', normalBalance: 'Credit' },
    { code: '3-1020', name: 'Simpanan Wajib', type: 'Equity', normalBalance: 'Credit' },
    { code: '3-1030', name: 'SHU Ditahan', type: 'Equity', normalBalance: 'Credit' },
    { code: '3-1040', name: 'SHU Periode Berjalan', type: 'Equity', normalBalance: 'Credit' },
    // Pendapatan
    { code: '4-1010', name: 'Pendapatan Jasa Pinjaman', type: 'Revenue', normalBalance: 'Credit' },
    { code: '4-1020', name: 'Pendapatan Administrasi', type: 'Revenue', normalBalance: 'Credit' },
    { code: '4-2010', name: 'Pendapatan Unit Usaha - Toko', type: 'Revenue', normalBalance: 'Credit' },
    { code: '4-2020', name: 'Pendapatan Unit Usaha - Jasa Foto Kopi', type: 'Revenue', normalBalance: 'Credit' },
    // Beban
    { code: '5-1010', name: 'Beban Gaji', type: 'Expense', normalBalance: 'Debit' },
    { code: '5-1020', name: 'Beban Listrik & Air', type: 'Expense', normalBalance: 'Debit' },
    { code: '5-1030', name: 'Beban ATK', type: 'Expense', normalBalance: 'Debit' },
    { code: '5-1040', name: 'Beban Transportasi', type: 'Expense', normalBalance: 'Debit' },
    { code: '5-1050', name: 'Beban Operasional Lainnya', type: 'Expense', normalBalance: 'Debit' },
];

export const initialBusinessUnits: BusinessUnit[] = [
    { id: 'BU1', name: 'Toko Kelontong Modern', description: 'Menjual kebutuhan pokok dan produk UMKM lokal.', managerName: 'Siti Aminah' },
    { id: 'BU2', name: 'Jasa Foto Kopi & ATK', description: 'Menyediakan jasa fotokopi, print, dan penjualan alat tulis kantor.', managerName: 'Budi Santoso' },
];

export const initialEmployees: Employee[] = [
    { id: 'E1', name: 'Rina Marlina', position: 'Kasir Toko', businessUnitId: 'BU1' },
    { id: 'E2', name: 'Joko Susilo', position: 'Staf Gudang', businessUnitId: 'BU1' },
    { id: 'E3', name: 'Dewi Lestari', position: 'Operator Fotokopi', businessUnitId: 'BU2' },
];

export const initialMembers: Member[] = [
    {
        id: 'M1',
        memberNumber: '520102200300001',
        nik: '5201021234560001',
        kk: '5201021234560001',
        name: 'Budi Santoso',
        birthPlace: 'Mataram',
        birthDate: '1985-05-10',
        gender: 'Laki-laki',
        address: 'Jl. Merdeka No. 10',
        dusun: 'Karang midang',
        rt: '001',
        phone: '081234567890',
        joinDate: '2024-01-15',
        photo: 'https://picsum.photos/seed/man1/200/300',
        isActive: true,
    },
    {
        id: 'M2',
        memberNumber: '520102200300002',
        nik: '5201022233440002',
        kk: '5201022233440001',
        name: 'Siti Aminah',
        birthPlace: 'Surabaya',
        birthDate: '1990-08-20',
        gender: 'Perempuan',
        address: 'Jl. Pahlawan No. 5',
        dusun: 'Adeng daye',
        rt: '003',
        phone: '081987654321',
        joinDate: '2024-02-20',
        photo: 'https://picsum.photos/seed/woman1/200/300',
        isActive: true,
    },
    {
        id: 'M3',
        memberNumber: '520102200300003',
        nik: '5201026543210003',
        kk: '5201026543210002',
        name: 'Ahmad Dahlan',
        birthPlace: 'Yogyakarta',
        birthDate: '1988-11-30',
        gender: 'Laki-laki',
        address: 'Gg. Damai No. 1',
        dusun: 'Karang midang',
        rt: '002',
        phone: '087712345678',
        joinDate: '2024-03-01',
        photo: 'https://picsum.photos/seed/man2/200/300',
        isActive: false,
    },
    {
        id: 'M4',
        memberNumber: '520102200300004',
        nik: '5201021122330004',
        kk: '5201021122330003',
        name: 'Dewi Lestari',
        birthPlace: 'Bandung',
        birthDate: '1992-02-14',
        gender: 'Perempuan',
        address: 'Jl. Kemerdekaan No. 17',
        dusun: 'Jagaraga barat',
        rt: '001',
        phone: '081234567891',
        joinDate: '2024-03-05',
        photo: 'https://picsum.photos/seed/woman2/200/300',
        isActive: true,
    },
    {
        id: 'M5',
        memberNumber: '520102200300005',
        nik: '5201024455660005',
        kk: '5201024455660004',
        name: 'Eko Prasetyo',
        birthPlace: 'Semarang',
        birthDate: '1980-07-25',
        gender: 'Laki-laki',
        address: 'Jl. Maju Mundur No. 8',
        dusun: 'Jagaraga timur',
        rt: '001',
        phone: '081234567892',
        joinDate: '2024-03-10',
        photo: 'https://picsum.photos/seed/man3/200/300',
        isActive: true,
    },
    {
        id: 'M6',
        memberNumber: '520102200300006',
        nik: '5201027788990006',
        kk: '5201027788990005',
        name: 'Fitriani',
        birthPlace: 'Medan',
        birthDate: '1995-01-01',
        gender: 'Perempuan',
        address: 'Jl. Sejahtera No. 9',
        dusun: 'Karang lamper',
        rt: '001',
        phone: '081234567893',
        joinDate: '2024-03-15',
        photo: 'https://picsum.photos/seed/woman3/200/300',
        isActive: false,
    },
    {
        id: 'M7',
        memberNumber: '520102200300007',
        nik: '5201021010100007',
        kk: '5201021010100006',
        name: 'Gunawan',
        birthPlace: 'Jakarta',
        birthDate: '1975-12-12',
        gender: 'Laki-laki',
        address: 'Jl. Ibukota No. 1',
        dusun: 'Timur raya',
        rt: '001',
        phone: '081234567894',
        joinDate: '2024-03-20',
        photo: 'https://picsum.photos/seed/man4/200/300',
        isActive: true,
    },
    {
        id: 'M8',
        memberNumber: '520102200300008',
        nik: '5201022020200008',
        kk: '5201022020200007',
        name: 'Hesti Purwanti',
        birthPlace: 'Denpasar',
        birthDate: '1998-09-09',
        gender: 'Perempuan',
        address: 'Jl. Pulau Dewata No. 2',
        dusun: 'Tinggar karang anyar',
        rt: '001',
        phone: '081234567895',
        joinDate: '2024-04-01',
        photo: 'https://picsum.photos/seed/woman4/200/300',
        isActive: true,
    },
    {
        id: 'M9',
        memberNumber: '520102200300009',
        nik: '5201023030300009',
        kk: '5201023030300008',
        name: 'Indra Jaya',
        birthPlace: 'Makassar',
        birthDate: '1983-03-03',
        gender: 'Laki-laki',
        address: 'Jl. Pantai Losari No. 3',
        dusun: 'Batu tumpeng 1',
        rt: '001',
        phone: '081234567896',
        joinDate: '2024-04-05',
        photo: 'https://picsum.photos/seed/man5/200/300',
        isActive: true,
    },
    {
        id: 'M10',
        memberNumber: '520102200300010',
        nik: '5201024040400010',
        kk: '5201024040400009',
        name: 'Juwita Sari',
        birthPlace: 'Palembang',
        birthDate: '1991-04-04',
        gender: 'Perempuan',
        address: 'Jl. Ampera No. 4',
        dusun: 'Batu tumpeng 2',
        rt: '001',
        phone: '081234567897',
        joinDate: '2024-04-10',
        photo: 'https://picsum.photos/seed/woman5/200/300',
        isActive: true,
    },
    {
        id: 'M11',
        memberNumber: '520102200300011',
        nik: '5201025050500011',
        kk: '5201025050500010',
        name: 'Kurniawan',
        birthPlace: 'Solo',
        birthDate: '1987-05-05',
        gender: 'Laki-laki',
        address: 'Jl. Slamet Riyadi No. 5',
        dusun: 'Karang midang',
        rt: '001',
        phone: '081234567898',
        joinDate: '2024-04-15',
        photo: 'https://picsum.photos/seed/man6/200/300',
        isActive: true,
    },
    {
        id: 'M12',
        memberNumber: '520102200300012',
        nik: '5201026060600012',
        kk: '5201026060600011',
        name: 'Lina Marlina',
        birthPlace: 'Cirebon',
        birthDate: '1993-06-06',
        gender: 'Perempuan',
        address: 'Jl. Batik No. 6',
        dusun: 'Adeng daye',
        rt: '003',
        phone: '081234567899',
        joinDate: '2024-04-20',
        photo: 'https://picsum.photos/seed/woman6/200/300',
        isActive: true,
    },
    {
        id: 'M13',
        memberNumber: '520102200300013',
        nik: '5201027070700013',
        kk: '5201027070700012',
        name: 'Muhammad Yusuf',
        birthPlace: 'Banjarmasin',
        birthDate: '1989-07-07',
        gender: 'Laki-laki',
        address: 'Jl. Pasar Terapung No. 7',
        dusun: 'Jagaraga barat',
        rt: '001',
        phone: '081234567800',
        joinDate: '2024-05-01',
        photo: 'https://picsum.photos/seed/man7/200/300',
        isActive: false,
    },
    {
        id: 'M14',
        memberNumber: '520102200300014',
        nik: '5201028080800014',
        kk: '5201028080800013',
        name: 'Nadia Putri',
        birthPlace: 'Pekanbaru',
        birthDate: '1996-08-08',
        gender: 'Perempuan',
        address: 'Jl. Lancang Kuning No. 8',
        dusun: 'Jagaraga timur',
        rt: '001',
        phone: '081234567801',
        joinDate: '2024-05-05',
        photo: 'https://picsum.photos/seed/woman7/200/300',
        isActive: true,
    },
    {
        id: 'M15',
        memberNumber: '520102200300015',
        nik: '5201029090900015',
        kk: '5201029090900014',
        name: 'Oktavianus',
        birthPlace: 'Jayapura',
        birthDate: '1994-10-10',
        gender: 'Laki-laki',
        address: 'Jl. Cendrawasih No. 9',
        dusun: 'Karang lamper',
        rt: '001',
        phone: '081234567802',
        joinDate: '2024-05-10',
        photo: 'https://picsum.photos/seed/man8/200/300',
        isActive: true,
    },
    {
        id: 'M16',
        memberNumber: '520102200300016',
        nik: '5201021110000016',
        kk: '5201021110000015',
        name: 'Putu Wijaya',
        birthPlace: 'Gianyar',
        birthDate: '1986-11-11',
        gender: 'Laki-laki',
        address: 'Jl. Seni Ukir No. 11',
        dusun: 'Timur raya',
        rt: '001',
        phone: '081234567803',
        joinDate: '2024-05-12',
        photo: 'https://picsum.photos/seed/man9/200/300',
        isActive: true,
    },
    {
        id: 'M17',
        memberNumber: '520102200300017',
        nik: '5201021212120017',
        kk: '5201021212120016',
        name: 'Rina Anggraini',
        birthPlace: 'Bogor',
        birthDate: '1997-12-12',
        gender: 'Perempuan',
        address: 'Jl. Istana No. 12',
        dusun: 'Tinggar karang anyar',
        rt: '001',
        phone: '081234567804',
        joinDate: '2024-05-15',
        photo: 'https://picsum.photos/seed/woman8/200/300',
        isActive: true,
    },
    {
        id: 'M18',
        memberNumber: '520102200300018',
        nik: '5201021313130018',
        kk: '5201021313130017',
        name: 'Surya Pratama',
        birthPlace: 'Padang',
        birthDate: '1982-01-13',
        gender: 'Laki-laki',
        address: 'Jl. Rumah Gadang No. 13',
        dusun: 'Batu tumpeng 1',
        rt: '001',
        phone: '081234567805',
        joinDate: '2024-05-20',
        photo: 'https://picsum.photos/seed/man10/200/300',
        isActive: false,
    },
    {
        id: 'M19',
        memberNumber: '520102200300019',
        nik: '5201021414140019',
        kk: '5201021414140018',
        name: 'Tia Monica',
        birthPlace: 'Manado',
        birthDate: '1999-02-14',
        gender: 'Perempuan',
        address: 'Jl. Bunaken No. 14',
        dusun: 'Batu tumpeng 2',
        rt: '001',
        phone: '081234567806',
        joinDate: '2024-05-22',
        photo: 'https://picsum.photos/seed/woman9/200/300',
        isActive: true,
    },
    {
        id: 'M20',
        memberNumber: '520102200300020',
        nik: '5201021515150020',
        kk: '5201021515150019',
        name: 'Umar Bakri',
        birthPlace: 'Pontianak',
        birthDate: '1979-03-15',
        gender: 'Laki-laki',
        address: 'Jl. Khatulistiwa No. 15',
        dusun: 'Karang midang',
        rt: '002',
        phone: '081234567807',
        joinDate: '2024-06-01',
        photo: 'https://picsum.photos/seed/man11/200/300',
        isActive: true,
    },
    {
        id: 'M21',
        memberNumber: '520102200300021',
        nik: '5201021616160021',
        kk: '5201021616160020',
        name: 'Vina Panduwinata',
        birthPlace: 'Ambon',
        birthDate: '1984-04-16',
        gender: 'Perempuan',
        address: 'Jl. Rempah No. 16',
        dusun: 'Adeng daye',
        rt: '003',
        phone: '081234567808',
        joinDate: '2024-06-05',
        photo: 'https://picsum.photos/seed/woman10/200/300',
        isActive: true,
    },
    {
        id: 'M22',
        memberNumber: '520102200300022',
        nik: '5201021717170022',
        kk: '5201021717170021',
        name: 'Wahyu Hidayat',
        birthPlace: 'Samarinda',
        birthDate: '1990-05-17',
        gender: 'Laki-laki',
        address: 'Jl. Mahakam No. 17',
        dusun: 'Jagaraga barat',
        rt: '001',
        phone: '081234567809',
        joinDate: '2024-06-10',
        photo: 'https://picsum.photos/seed/man12/200/300',
        isActive: true,
    },
    {
        id: 'M23',
        memberNumber: '520102200300023',
        nik: '5201021818180023',
        kk: '5201021818180022',
        name: 'Yulia Citra',
        birthPlace: 'Malang',
        birthDate: '1993-06-18',
        gender: 'Perempuan',
        address: 'Jl. Apel No. 18',
        dusun: 'Jagaraga timur',
        rt: '001',
        phone: '081234567810',
        joinDate: '2024-06-15',
        photo: 'https://picsum.photos/seed/woman11/200/300',
        isActive: true,
    },
    {
        id: 'M24',
        memberNumber: '520102200300024',
        nik: '5201021919190024',
        kk: '5201021919190023',
        name: 'Zainal Abidin',
        birthPlace: 'Aceh',
        birthDate: '1981-07-19',
        gender: 'Laki-laki',
        address: 'Jl. Serambi Mekkah No. 19',
        dusun: 'Karang lamper',
        rt: '001',
        phone: '081234567811',
        joinDate: '2024-07-01',
        photo: 'https://picsum.photos/seed/man13/200/300',
        isActive: false,
    },
    {
        id: 'M25',
        memberNumber: '520102200300025',
        nik: '5201022121210025',
        kk: '5201022121210024',
        name: 'Rani Permata',
        birthPlace: 'Mataram',
        birthDate: '2000-01-20',
        gender: 'Perempuan',
        address: 'Jl. Udayana No. 20',
        dusun: 'Karang midang',
        rt: '001',
        phone: '081234567812',
        joinDate: '2024-07-05',
        photo: 'https://picsum.photos/seed/woman12/200/300',
        isActive: true,
    },
];

export const initialDusun: Dusun[] = [
    { id: 'D01', name: 'Karang midang', rts: ['001', '002'] },
    { id: 'D02', name: 'Adeng daye', rts: ['003'] },
    { id: 'D03', name: 'Jagaraga barat', rts: ['001'] },
    { id: 'D04', name: 'Jagaraga timur', rts: ['001'] },
    { id: 'D05', name: 'Karang lamper', rts: ['001'] },
    { id: 'D06', name: 'Timur raya', rts: ['001'] },
    { id: 'D07', name: 'Tinggar karang anyar', rts: ['001'] },
    { id: 'D08', name: 'Batu tumpeng 1', rts: ['001'] },
    { id: 'D09', name: 'Batu tumpeng 2', rts: ['001'] },
];

export const initialGeneralLedger: GeneralTransaction[] = [
    // --- June 2024 ---
    { id: 'GT1', date: '2024-06-05T10:00:00Z', description: 'Pendapatan jasa pinjaman M5', entries: [ { accountCode: '1-1010', debit: 150000, credit: 0 }, { accountCode: '4-1010', debit: 0, credit: 150000 } ] },
    { id: 'GT2', date: '2024-06-10T11:00:00Z', description: 'Pembelian ATK bulan Juni', entries: [ { accountCode: '5-1030', debit: 125000, credit: 0 }, { accountCode: '1-1010', debit: 0, credit: 125000 } ] },
    { id: 'GT3', date: '2024-06-15T14:30:00Z', description: 'Biaya transportasi rapat pengurus', entries: [ { accountCode: '5-1040', debit: 200000, credit: 0 }, { accountCode: '1-1010', debit: 0, credit: 200000 } ] },
    { id: 'GT4', date: '2024-06-20T09:00:00Z', description: 'Pendapatan Unit Toko', businessUnitId: 'BU1', entries: [ { accountCode: '1-1010', debit: 575000, credit: 0 }, { accountCode: '4-2010', debit: 0, credit: 575000 } ] },
    { id: 'GT5', date: '2024-06-28T16:00:00Z', description: 'Biaya operasional lainnya', entries: [ { accountCode: '5-1050', debit: 350000, credit: 0 }, { accountCode: '1-1010', debit: 0, credit: 350000 } ] },
    
    // --- July 2024 ---
    { id: 'GT6', date: '2024-07-05T10:00:00Z', description: 'Pendapatan jasa pinjaman M1', entries: [ { accountCode: '1-1010', debit: 250000, credit: 0 }, { accountCode: '4-1010', debit: 0, credit: 250000 } ] },
    { id: 'GT7', date: '2024-07-10T11:00:00Z', description: 'Pembelian ATK & Materai', entries: [ { accountCode: '5-1030', debit: 215000, credit: 0 }, { accountCode: '1-1010', debit: 0, credit: 215000 } ] },
    { id: 'GT8', date: '2024-07-12T15:00:00Z', description: 'Pendapatan administrasi anggota baru', entries: [ { accountCode: '1-1010', debit: 50000, credit: 0 }, { accountCode: '4-1020', debit: 0, credit: 50000 } ] },
    { id: 'GT9', date: '2024-07-25T13:00:00Z', description: 'Biaya konsumsi rapat anggota', entries: [ { accountCode: '5-1050', debit: 450000, credit: 0 }, { accountCode: '1-1010', debit: 0, credit: 450000 } ] },
    { id: 'GT10', date: '2024-07-28T10:30:00Z', description: 'Pendapatan Jasa Foto Kopi', businessUnitId: 'BU2', entries: [ { accountCode: '1-1010', debit: 320000, credit: 0 }, { accountCode: '4-2020', debit: 0, credit: 320000 } ] },
    
    // --- August 2024 (so far) ---
    { id: 'GT11', date: '2024-08-02T09:30:00Z', description: 'Biaya fotokopi laporan', entries: [ { accountCode: '5-1030', debit: 60000, credit: 0 }, { accountCode: '1-1010', debit: 0, credit: 60000 } ] },
    { id: 'GT12', date: '2024-08-05T11:00:00Z', description: 'Pendapatan jasa pinjaman M12', entries: [ { accountCode: '1-1010', debit: 95000, credit: 0 }, { accountCode: '4-1010', debit: 0, credit: 95000 } ] },
];

const generateInitialAccounts = () => {
    let accounts: SavingsAccount[] = [];
    const pokokProduct = initialSavingsProducts.find(p => p.id === 'SP01');
    const wajibProduct = initialSavingsProducts.find(p => p.id === 'SP02');
    const POKOK_TARGET_AMOUNT = pokokProduct?.amount || 200000;
    const WAJIB_MONTHLY_AMOUNT = wajibProduct?.amount || 10000;

    initialMembers.forEach(member => {
        const joinDate = new Date(member.joinDate);

        // Simpanan Pokok
        const pokokBalance = member.id === 'M1' ? POKOK_TARGET_AMOUNT : 100000;
        accounts.push({
            memberId: member.id,
            productId: 'SP01',
            balance: pokokBalance,
            targetAmount: POKOK_TARGET_AMOUNT,
            transactions: [{ 
                id: `T${member.id}-P1`, 
                date: `${member.joinDate}T10:00:00Z`, 
                type: 'deposit', 
                amount: pokokBalance, 
                officer: 'Admin Sistem', 
                balanceAfter: pokokBalance,
                notes: 'Setoran Awal' 
            }]
        });

        // Simpanan Wajib
        const wajibTransactions: any[] = [];
        const paidMonths: string[] = [];
        let currentWajibBalance = 0;
        
        // Let's create some history for member M1 (Budi Santoso)
        if (member.id === 'M1') {
            const startDate = new Date(joinDate);
            // Pay from Feb to July
            for (let i = 1; i <= 6; i++) {
                const paymentDate = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1);
                currentWajibBalance += WAJIB_MONTHLY_AMOUNT;
                wajibTransactions.push({
                    id: `T${member.id}-W${i}`,
                    date: paymentDate.toISOString(),
                    type: 'deposit',
                    amount: WAJIB_MONTHLY_AMOUNT,
                    officer: 'Admin Sistem',
                    balanceAfter: currentWajibBalance,
                    notes: `Iuran Wajib ${paymentDate.toLocaleString('id-ID', { month: 'long' })}`
                });
                paidMonths.push(`${paymentDate.getFullYear()}-${(paymentDate.getMonth() + 1).toString().padStart(2, '0')}`);
            }
        }
        
        // History for member M2 (Siti Aminah)
        if (member.id === 'M2') {
             const startDate = new Date(joinDate);
             // Pay from Mar to July
             for (let i = 1; i <= 5; i++) {
                const paymentDate = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1);
                currentWajibBalance += WAJIB_MONTHLY_AMOUNT;
                wajibTransactions.push({
                    id: `T${member.id}-W${i}`,
                    date: paymentDate.toISOString(),
                    type: 'deposit',
                    amount: WAJIB_MONTHLY_AMOUNT,
                    officer: 'Admin Sistem',
                    balanceAfter: currentWajibBalance,
                    notes: `Iuran Wajib ${paymentDate.toLocaleString('id-ID', { month: 'long' })}`
                });
                paidMonths.push(`${paymentDate.getFullYear()}-${(paymentDate.getMonth() + 1).toString().padStart(2, '0')}`);
            }
        }

        accounts.push({
            memberId: member.id,
            productId: 'SP02',
            balance: currentWajibBalance,
            transactions: wajibTransactions,
            paidMonths: paidMonths
        });


        // Simpanan Sukarela for M1
        if (member.id === 'M1') {
            accounts.push({
                memberId: 'M1',
                productId: 'SP03',
                balance: 1500000,
                transactions: [
                    { id: 'T8', date: '2024-03-10T14:00:00Z', type: 'deposit', amount: 500000, officer: 'Admin', balanceAfter: 500000 },
                    { id: 'T9', date: '2024-05-20T11:00:00Z', type: 'deposit', amount: 1000000, officer: 'Admin', balanceAfter: 1500000 },
                ],
            });
        }
    });
    return accounts;
};

// --- Sample Loan Data ---
const generateSampleLoan = (): LoanAccount[] => {
    const loanPrincipal = 5000000;
    const loanProduct = initialLoanProducts[0]; // Modal Usaha, 12% per year, 12 months
    const monthlyInterestRate = loanProduct.interestRate / 12 / 100;
    const monthlyPrincipal = loanPrincipal / loanProduct.tenor;
    
    const installments: PaymentInstallment[] = [];
    
    for (let i = 1; i <= loanProduct.tenor; i++) {
        const interest = loanPrincipal * monthlyInterestRate;
        const total = monthlyPrincipal + interest;
        
        installments.push({
            installmentNumber: i,
            dueDate: new Date(2024, 3 + i, 5).toISOString(), // Starts in May 2024
            principal: monthlyPrincipal,
            interest: interest,
            total: total,
            status: i <= 4 ? 'Lunas' : 'Belum Lunas', // Assume 4 months have been paid (Mei, Jun, Jul, Agu)
            paymentDate: i <= 4 ? new Date(2024, 3 + i, 3).toISOString() : undefined,
        });
    }

    const paidInstallments = installments.filter(i => i.status === 'Lunas').length;
    const remainingPrincipal = loanPrincipal - (paidInstallments * monthlyPrincipal);

    return [
        {
            id: 'LA01',
            memberId: 'M1', // Budi Santoso
            productId: 'LP01',
            principal: loanPrincipal,
            startDate: new Date(2024, 3, 5).toISOString(),
            remainingPrincipal: remainingPrincipal,
            installments: installments,
        }
    ];
};

export const initialLoanAccounts: LoanAccount[] = generateSampleLoan();
export const initialSavingsAccounts: SavingsAccount[] = generateInitialAccounts();