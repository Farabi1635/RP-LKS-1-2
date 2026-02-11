class LKSManager {
    constructor() {
        // Data siswa default
        this.defaultDataSiswa = {
            "VII": ["Aditya Fahreza", "Al-Fatir Nur Rizky", "Anita Nur'aini", "Arobi Hafiz", "Azriel Aizhafran", "Bayu Hadi Wibisono", "Dafa Caesar Aprilio", "Delicia Alya Wibisono", "Dina", "Dini", "Faridzul Ilham Junaedi", "Haikal", "Hapid Zuhri", "Laura Runiandra Putri", "Lintang Nur Anggraeni", "Mentari Falaysafitri R", "Muhammad Azki Ramadan", "Muhammad Azmi Fuadi", "Muhammad Devine", "Muhammad Yogi Saputra", "Nazila Nurapriani", "Nazla Muzdalifah", "Noer Hasanah", "Pricilia Aqila Zahwa", "Radyan Putra Pratama", "Raja", "Rifqah Aaidah Qoddriyah", "Royana", "Tian Ramdani", "Yuliatun", "Marshela Septia Agustin"],
            "VIII": ["Alika Nayla Putri", "Anita Az-Zahra", "Caprilio Harianja", "Dewi Cempaka Angraeni", "Fadel Raditya Hafiz", "Gihon Jeremy", "Herlangga", "Ilham Ramadhan", "Indah Agus Tina", "Izdinar Khalid Rahmansyah", "Keyla Ilmi Nur Fauziah", "Mohammad Ridwan Maulana", "Muhammad Alam Fauzan", "Muhammad Caesar Hanief", "Muhammad Zulfiqar", "Muhamad Irfan Aditya", "Muhamad Rizki Aditya", "Nadilah Syafitri", "Nicky Fauziah", "Niken Widyaningsih", "Nurbaina", "Parid Ahmad Endang", "Sofyan Saputra", "Syarif Hidayatullah", "Teguh Pirmansyah", "Vanessa Ardila Putri", "Wan Naya Vanilla", "Yuni Awalia"],
            "IX": ["Achmad Yoga Pratama", "Alexsandra Vania Maylani Putri", "Anisa Nazwa Putri", "Aulia", "Christian Septiranda", "Dea Inggita Khoirunnisa Rajiman", "Deka Saputra", "Descham Adrian Mustamu", "Eva Nurmalasari", "Fatma Liviyana", "IBnu Tegar Athaullah", "Indri Nur'aini", "Juan Naufal Adelar", "Kanaya Thabita", "Khaerunnissa", "M Afrizal Natayudha", "M Lazuardy Al Faribi Wibisono", "M Rio Setiawan", "Malisa Dwi Lestari", "Muhammad Fahat", "Muhammad Rizky", "Natasya Nurainita", "Nizam Abdu Fadillah", "Nursahada", "Rafi Muhamad", "Renal Putra Selapada", "Sandy Saputra Namin", "Sila Rahmadani", "Vieny Herlina Oktavia Hutabarat", "Zian Alqiano"]
        };
        
        // Load data siswa dari localStorage atau gunakan default
        const savedDataSiswa = localStorage.getItem('lks_siswa_data');
        this.dataSiswa = savedDataSiswa ? JSON.parse(savedDataSiswa) : JSON.parse(JSON.stringify(this.defaultDataSiswa));
        
        // Load data pembayaran
        this.state = JSON.parse(localStorage.getItem('lks_storage')) || {};
        
        // Inisialisasi
        this.init();
    }

    init() {
        const selectKelas = document.getElementById('selectKelas');
        selectKelas.innerHTML = '';
        Object.keys(this.dataSiswa).sort().forEach(kelas => {
            const opt = document.createElement('option');
            opt.value = kelas;
            opt.textContent = `Kelas ${kelas}`;
            selectKelas.appendChild(opt);
        });

        selectKelas.value = 'VII';
        selectKelas.addEventListener('change', () => this.render());
        document.getElementById('selectSemester').addEventListener('change', () => this.render());
        
        // Inisialisasi modal
        this.initModals();
        
        // Render awal
        this.render();
    }

    initModals() {
        // Setup modal tambah siswa
        const addModal = document.getElementById('addSiswaModal');
        if (addModal) {
            const kelasSelect = document.getElementById('addSiswaKelas');
            kelasSelect.innerHTML = '';
            Object.keys(this.dataSiswa).sort().forEach(kelas => {
                const opt = document.createElement('option');
                opt.value = kelas;
                opt.textContent = `Kelas ${kelas}`;
                kelasSelect.appendChild(opt);
            });
        }
    }

    getCurrentKey() {
        const kelas = document.getElementById('selectKelas').value;
        const sem = document.getElementById('selectSemester').value;
        return `${kelas}_${sem}`;
    }

    render() {
        const key = this.getCurrentKey();
        const tbody = document.getElementById('siswaList');
        const currentData = this.state[key] || {};
        const kelas = document.getElementById('selectKelas').value;

        tbody.innerHTML = '';
        let total = 0;
        let lunasCount = 0;

        // Cek apakah kelas memiliki siswa
        if (!this.dataSiswa[kelas] || this.dataSiswa[kelas].length === 0) {
            // Tampilkan pesan jika tidak ada siswa
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td colspan="4" class="text-center py-4">
                    <i class="bi bi-people fs-2 text-muted d-block mb-2"></i>
                    <span class="text-muted">Belum ada siswa di kelas ini</span>
                    <button class="btn btn-sm btn-primary d-block mx-auto mt-2" onclick="app.showAddModal()">
                        <i class="bi bi-plus-circle"></i> Tambah Siswa
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
            
            document.getElementById('grandTotalDisplay').innerHTML = `
                <span class="text-muted small">Total Penerimaan</span>
                <div class="h4 fw-bold text-primary mb-0">Rp 0</div>
            `;
            
            document.getElementById('siswaCount').textContent = '0';
            document.getElementById('lunasCount').textContent = '0';
            document.getElementById('belumLunasCount').textContent = '0';
            
            this.updateStatistics();
            return;
        }

        // Urutkan siswa berdasarkan abjad
        const sortedSiswa = [...this.dataSiswa[kelas]].sort((a, b) => a.localeCompare(b));

        sortedSiswa.forEach((nama, index) => {
            const savedInfo = currentData[nama] || { status: 'Belum Lunas', nominal: 0 };
            const nominal = parseInt(savedInfo.nominal) || 0;
            total += nominal;
            if (savedInfo.status === 'Lunas') lunasCount++;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <span class="badge bg-secondary bg-opacity-10 text-dark">${index + 1}</span>
                </td>
                <td>
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="d-flex align-items-center">
                            <div class="avatar-circle me-2">${nama.charAt(0).toUpperCase()}</div>
                            <span class="nama-siswa">${nama}</span>
                        </div>
                        <button class="btn btn-link text-danger p-0 ms-2" onclick="app.deleteSiswa('${nama.replace(/'/g, "\\'")}')" title="Hapus Siswa">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </td>
                <td>
                    <select class="form-select form-select-sm status-input border-0 bg-light" data-nama="${nama.replace(/'/g, "&apos;")}" style="cursor: pointer;">
                        <option value="Belum Lunas" ${savedInfo.status === 'Belum Lunas' ? 'selected' : ''}>⏳ Belum Lunas</option>
                        <option value="Lunas" ${savedInfo.status === 'Lunas' ? 'selected' : ''}>✅ Lunas</option>
                    </select>
                </td>
                <td>
                    <div class="input-group input-group-sm">
                        <span class="input-group-text bg-light border-0">Rp</span>
                        <input type="number" class="form-control nominal-input border-0 bg-light" 
                               data-nama="${nama.replace(/'/g, "&apos;")}" value="${nominal}" placeholder="0" min="0">
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Update total
        document.getElementById('grandTotalDisplay').innerHTML = `
            <span class="text-muted small">Total Penerimaan</span>
            <div class="h4 fw-bold text-primary mb-0">Rp ${total.toLocaleString('id-ID')}</div>
        `;
        
        // Update counters
        document.getElementById('siswaCount').textContent = sortedSiswa.length || 0;
        document.getElementById('lunasCount').textContent = lunasCount;
        document.getElementById('belumLunasCount').textContent = sortedSiswa.length - lunasCount;
        
        this.updateStatistics();
    }

    updateStatistics() {
        const key = this.getCurrentKey();
        const currentData = this.state[key] || {};
        const kelas = document.getElementById('selectKelas').value;
        
        let totalSiswa = this.dataSiswa[kelas]?.length || 0;
        let lunasCount = 0;
        let totalNominal = 0;
        
        if (this.dataSiswa[kelas]) {
            this.dataSiswa[kelas].forEach(nama => {
                if (currentData[nama]) {
                    if (currentData[nama].status === 'Lunas') lunasCount++;
                    totalNominal += parseInt(currentData[nama].nominal) || 0;
                }
            });
        }

        const statsContainer = document.getElementById('statisticsContainer');
        if (statsContainer) {
            statsContainer.innerHTML = `
                <div class="row g-2">
                    <div class="col-md-4">
                        <div class="stat-card bg-primary bg-opacity-10 p-2 rounded-3">
                            <div class="d-flex align-items-center">
                                <div class="stat-icon bg-primary text-white rounded-circle me-2">
                                    <i class="bi bi-people-fill"></i>
                                </div>
                                <div>
                                    <small class="text-muted">Total Siswa</small>
                                    <h5 class="mb-0 fw-bold">${totalSiswa}</h5>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="stat-card bg-success bg-opacity-10 p-2 rounded-3">
                            <div class="d-flex align-items-center">
                                <div class="stat-icon bg-success text-white rounded-circle me-2">
                                    <i class="bi bi-check-circle-fill"></i>
                                </div>
                                <div>
                                    <small class="text-muted">Lunas</small>
                                    <h5 class="mb-0 fw-bold">${lunasCount}</h5>
                                    <small class="text-success">${totalSiswa ? ((lunasCount/totalSiswa)*100).toFixed(0) : 0}%</small>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="stat-card bg-warning bg-opacity-10 p-2 rounded-3">
                            <div class="d-flex align-items-center">
                                <div class="stat-icon bg-warning text-white rounded-circle me-2">
                                    <i class="bi bi-hourglass-split"></i>
                                </div>
                                <div>
                                    <small class="text-muted">Belum Lunas</small>
                                    <h5 class="mb-0 fw-bold">${totalSiswa - lunasCount}</h5>
                                    <small class="text-warning">${totalSiswa ? (((totalSiswa - lunasCount)/totalSiswa*100)).toFixed(0) : 0}%</small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }
        
        document.getElementById('lastUpdate').innerHTML = `${new Date().toLocaleTimeString('id-ID')}`;
    }

    showAddModal() {
        const modal = new bootstrap.Modal(document.getElementById('addSiswaModal'));
        document.getElementById('addSiswaName').value = '';
        modal.show();
    }

    addSiswa() {
        const kelas = document.getElementById('addSiswaKelas').value;
        const nama = document.getElementById('addSiswaName').value.trim();
        
        if (!nama) {
            alert('Nama siswa tidak boleh kosong!');
            return;
        }

        if (!this.dataSiswa[kelas]) {
            this.dataSiswa[kelas] = [];
        }

        if (this.dataSiswa[kelas].includes(nama)) {
            alert('Nama siswa sudah terdaftar di kelas ini!');
            return;
        }

        this.dataSiswa[kelas].push(nama);
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('addSiswaModal'));
        modal.hide();
        
        // Update select kelas options
        this.updateKelasOptions();
        
        // Set kelas yang dipilih
        document.getElementById('selectKelas').value = kelas;
        
        // Simpan ke localStorage
        this.saveSiswaData();
        
        // Render ulang
        this.render();
        
        alert(`Siswa "${nama}" berhasil ditambahkan`);
    }

    deleteSiswa(nama) {
        if (!confirm(`Hapus siswa "${nama}"?`)) {
            return;
        }

        const kelas = document.getElementById('selectKelas').value;
        const index = this.dataSiswa[kelas].indexOf(nama);
        
        if (index > -1) {
            this.dataSiswa[kelas].splice(index, 1);
            
            // Hapus juga data pembayaran siswa
            const key = this.getCurrentKey();
            if (this.state[key] && this.state[key][nama]) {
                delete this.state[key][nama];
                localStorage.setItem('lks_storage', JSON.stringify(this.state));
            }
            
            this.saveSiswaData();
            this.render();
            
            alert(`Siswa "${nama}" dihapus`);
        }
    }

    resetToDefault() {
        if (!confirm('Kembalikan ke daftar siswa default?')) {
            return;
        }

        this.dataSiswa = JSON.parse(JSON.stringify(this.defaultDataSiswa));
        this.saveSiswaData();
        this.updateKelasOptions();
        this.render();
        
        alert('Data siswa dikembalikan ke default');
    }

    saveSiswaData() {
        localStorage.setItem('lks_siswa_data', JSON.stringify(this.dataSiswa));
    }

    updateKelasOptions() {
        const selectKelas = document.getElementById('selectKelas');
        const addKelasSelect = document.getElementById('addSiswaKelas');
        
        selectKelas.innerHTML = '';
        addKelasSelect.innerHTML = '';
        
        Object.keys(this.dataSiswa).sort().forEach(kelas => {
            // Untuk select utama
            const opt1 = document.createElement('option');
            opt1.value = kelas;
            opt1.textContent = `Kelas ${kelas}`;
            selectKelas.appendChild(opt1);
            
            // Untuk modal tambah
            const opt2 = document.createElement('option');
            opt2.value = kelas;
            opt2.textContent = `Kelas ${kelas}`;
            addKelasSelect.appendChild(opt2);
        });
        
        selectKelas.value = 'VII';
    }

    saveData() {
        const key = this.getCurrentKey();
        const statusInputs = document.querySelectorAll('.status-input');
        const nominalInputs = document.querySelectorAll('.nominal-input');
        
        if (!this.state[key]) this.state[key] = {};

        statusInputs.forEach((input, i) => {
            const nama = input.dataset.nama;
            const nominal = parseInt(nominalInputs[i].value) || 0;
            
            this.state[key][nama] = {
                status: input.value,
                nominal: nominal
            };
        });

        localStorage.setItem('lks_storage', JSON.stringify(this.state));
        alert('Data pembayaran tersimpan');
        this.render();
    }

    resetDataPembayaran() {
        if (confirm('Reset data pembayaran kelas ini?')) {
            const key = this.getCurrentKey();
            this.state[key] = {};
            localStorage.setItem('lks_storage', JSON.stringify(this.state));
            alert('Data pembayaran direset');
            this.render();
        }
    }

    // EXPORT EXCEL - SIMPEL & HEMAT
    exportExcel() {
        const key = this.getCurrentKey();
        const [kelas, semester] = key.split('_');
        
        const rows = document.querySelectorAll('#siswaList tr');
        
        // Skip jika tidak ada data
        if (rows.length === 1 && rows[0].querySelector('td[colspan]')) {
            alert('Tidak ada data untuk diekspor!');
            return;
        }
        
        // Data sederhana
        const wsData = [
            [`LKS Kelas ${kelas} ${semester.replace('LKS', 'Semester ')}`],
            [],
            ["No", "Nama", "Status", "Nominal"]
        ];
        
        let total = 0;
        
        rows.forEach((row, index) => {
            const namaCell = row.querySelectorAll('td')[1];
            if (namaCell) {
                const nama = namaCell.querySelector('.nama-siswa')?.innerText || namaCell.innerText.trim();
                const status = row.querySelector('.status-input')?.value || '-';
                const nominal = parseInt(row.querySelector('.nominal-input')?.value) || 0;
                total += nominal;
                
                wsData.push([
                    index + 1,
                    nama,
                    status,
                    nominal
                ]);
            }
        });

        // Total
        wsData.push([]);
        wsData.push(["", "TOTAL", "", total]);

        const ws = XLSX.utils.aoa_to_sheet(wsData);
        ws['!cols'] = [{ wch: 5 }, { wch: 35 }, { wch: 12 }, { wch: 15 }];
        
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, `Kelas ${kelas}`);
        XLSX.writeFile(wb, `LKS_Kelas_${kelas}_${semester}.xlsx`);
    }

    // EXPORT PDF - DENGAN WARNA SOFT
    exportPDF() {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        const key = this.getCurrentKey();
        const [kelas, semester] = key.split('_');
        
        const rows = document.querySelectorAll('#siswaList tr');
        
        // Skip jika tidak ada data
        if (rows.length === 1 && rows[0].querySelector('td[colspan]')) {
            alert('Tidak ada data untuk diekspor!');
            return;
        }
        
        // HEADER dengan warna biru soft
        doc.setFillColor(235, 245, 255);
        doc.rect(0, 0, 210, 22, 'F');
        
        doc.setTextColor(41, 71, 122);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(`LKS Kelas ${kelas} ${semester.replace('LKS', 'Semester ')}`, 105, 12, { align: 'center' });
        
        doc.setTextColor(80, 80, 80);
        doc.setFontSize(8);
        doc.text(new Date().toLocaleDateString('id-ID'), 105, 19, { align: 'center' });
        
        doc.setTextColor(0, 0, 0);
        
        const tableData = [];
        let total = 0;
        
        rows.forEach((row, index) => {
            const namaCell = row.querySelectorAll('td')[1];
            if (namaCell) {
                const nama = namaCell.querySelector('.nama-siswa')?.innerText || namaCell.innerText.trim();
                const status = row.querySelector('.status-input')?.value || '-';
                const nominal = parseInt(row.querySelector('.nominal-input')?.value) || 0;
                total += nominal;
                
                tableData.push([
                    (index + 1).toString(),
                    nama,
                    status === 'Lunas' ? 'Lunas' : 'Belum',
                    `Rp ${nominal.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`
                ]);
            }
        });

        // TABEL dengan warna pemisah
        doc.autoTable({
            head: [['No', 'Nama Siswa', 'Status', 'Nominal']],
            body: tableData,
            foot: [['', 'TOTAL', '', `Rp ${total.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`]],
            startY: 28,
            theme: 'grid',
            styles: {
                fontSize: 8,
                cellPadding: 2,
                lineColor: [210, 220, 230],
                lineWidth: 0.1,
            },
            headStyles: {
                fillColor: [235, 245, 255],
                textColor: [41, 71, 122],
                fontStyle: 'bold',
                fontSize: 8.5,
                halign: 'center',
            },
            footStyles: {
                fillColor: [245, 245, 245],
                textColor: [0, 0, 0],
                fontStyle: 'bold',
                fontSize: 8.5,
            },
            alternateRowStyles: {
                fillColor: [250, 250, 250],
            },
            columnStyles: {
                0: { cellWidth: 15, halign: 'center' },
                1: { cellWidth: 70 },
                2: { cellWidth: 25, halign: 'center' },
                3: { cellWidth: 40, halign: 'right' }
            },
            margin: { left: 14, right: 14 },
        });

        // Garis pemisah
        const finalY = doc.lastAutoTable.finalY + 5;
        doc.setDrawColor(180, 200, 230);
        doc.setLineWidth(0.2);
        doc.line(14, finalY, 196, finalY);
        
        // Footer
        doc.setFontSize(6.5);
        doc.setTextColor(120, 120, 120);
        doc.text(`Dicetak: ${new Date().toLocaleString('id-ID')}`, 105, 285, { align: 'center' });

        doc.save(`LKS_Kelas_${kelas}_${semester}.pdf`);
    }

    // EXPORT PDF - VERSI SUPER HEMAT (alternatif)
    exportPDFMini() {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        const key = this.getCurrentKey();
        const [kelas, semester] = key.split('_');
        
        const rows = document.querySelectorAll('#siswaList tr');
        
        if (rows.length === 1 && rows[0].querySelector('td[colspan]')) {
            alert('Tidak ada data untuk diekspor!');
            return;
        }
        
        // Header minimal
        doc.setFillColor(240, 240, 240);
        doc.rect(0, 0, 210, 15, 'F');
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text(`LKS ${kelas} ${semester.replace('LKS', 'S')}`, 14, 10);
        
        const tableData = [];
        let total = 0;
        
        rows.forEach((row, index) => {
            const namaCell = row.querySelectorAll('td')[1];
            if (namaCell) {
                const nama = namaCell.querySelector('.nama-siswa')?.innerText || namaCell.innerText.trim();
                const status = row.querySelector('.status-input')?.value || '-';
                const nominal = parseInt(row.querySelector('.nominal-input')?.value) || 0;
                total += nominal;
                
                tableData.push([
                    (index + 1).toString(),
                    nama.substring(0, 15), // Potong nama jika terlalu panjang
                    status === 'Lunas' ? 'L' : 'B',
                    nominal.toString()
                ]);
            }
        });

        doc.autoTable({
            head: [['#', 'Nama', 'St', 'Nominal']],
            body: tableData,
            foot: [['', 'Total', '', total.toString()]],
            startY: 20,
            theme: 'plain',
            styles: { fontSize: 7, cellPadding: 1.5 },
            headStyles: { fillColor: [230, 240, 250], fontStyle: 'bold' },
            footStyles: { fillColor: [240, 240, 240], fontStyle: 'bold' },
            columnStyles: {
                0: { cellWidth: 10, halign: 'center' },
                1: { cellWidth: 65 },
                2: { cellWidth: 12, halign: 'center' },
                3: { cellWidth: 30, halign: 'right' }
            }
        });

        doc.save(`LKS_${kelas}_${semester}_mini.pdf`);
    }
}

// Inisialisasi Aplikasi
const app = new LKSManager();