# Anggota Kelompok kingkong 123 ahay
- Ahmad Kayla Wirananda     103012530029
- Fahri Al Fahidi Husni     103012530066
- Renanda Dava Putra Rasyid 103012500212


# Simpul — Laboratorium DFS

Aplikasi tugas besar Analisis Kompleksitas Algoritma untuk topik 164, Depth-First Search pada Graf. Web membandingkan pencarian jalur pertemanan menggunakan DFS iteratif dan DFS rekursif.

## Menjalankan di laptop

Ekstrak ZIP terlebih dahulu, kemudian buka folder hasil ekstraksi di VS Code. Buka index.html di Edge, Chrome atau Firefox. Seluruh kode dan dataset ada di dalam folder. Kamu juga bisa menjalankannya dengan Live Server. Untuk hosting statis, unggah index.html beserta seluruh berkas dan folder yang menyertainya.




## Urutan belajar

1. Buka **Kode & hitungan**. Ikuti contoh akun 2 ke 28, lalu tekan **Buka contoh di eksplorasi**. Empat akun dikunjungi, lima entri tetangga dibaca, dan tiga relasi membentuk jalur.
2. Buka **dfs.js**. Baca readNetwork dan inducedGraph untuk melihat perubahan dari pasangan ID menjadi daftar ketetanggaan. Pelajari dfsIterative dan dfsRecursive berdampingan. nextIndex menyimpan indeks tetangga berikutnya dalam stack eksplisit. Di versi rekursif, pemanggilan yang sedang ditunda menyimpan posisi loop tersebut.
3. Coba **6 ke 28** pada sampel demo. Bandingkan jalur hijau dengan langkah mundur dari akun 2, 44, dan 20. Ganti implementasi, lalu ulangi. Coba **6 ke 11** untuk kasus terputus di sampel. Pilih **6 ke 6** untuk kasus terbaik.
4. Buka **Uji kinerja**. Jalankan beberapa ukuran dengan skenario yang sama. Unduh CSV untuk menyusun grafik dan analisis laporan. Simpan hasil dari laptop yang dipakai saat presentasi dan catat browser serta skenario.
5. Di dataset lengkap terdapat 4.039 akun dan 88.234 sisi. Seluruh akun terhubung. Pada subgraf berukuran N, web memakai ID 0 sampai N − 1 dan hanya relasi dengan kedua ujung di himpunan tersebut. Pada tampilan besar, gambar menampilkan maksimal 24 akun, sedangkan pencarian menggunakan semua akun dalam input.

## Membaca perhitungan

Satu pemeriksaan tetangga terjadi ketika DFS membaca satu entri dari daftar ketetanggaan. Pada graf tak berarah, satu sisi disimpan pada kedua ujungnya sehingga penelusuran penuh memeriksa 2E entri. Jumlah kunjungan akun paling banyak V. Waktu kasus terburuk adalah O(V + E) dan biaya penelusuran penuh komponen yang mencakup seluruh graf adalah Θ(V + E). Pencarian berhenti segera saat tujuan ditemukan. Jika asal sama dengan tujuan dan graf sudah tersedia, waktunya Θ(1). Memori tambahan pencarian tanpa tracing adalah O(V).

Pada benchmark, fungsi yang sama mengembalikan jalur serta penghitung operasi untuk kedua metode. Pembuatan graf, pemilihan target, tracing dan rendering berada di luar pengukuran. Setiap kelompok menjalankan beberapa pencarian agar durasinya terukur. Waktu kelompok dibagi jumlah ulangan dan diambil median dari tujuh kelompok. Urutan pengukuran kedua metode ditukar antarkelompok. Angka milidetik dipengaruhi browser dan perangkat. Jika rekursi mencapai batas call stack, tabel menandai kondisi tersebut.

## Berkas

| Berkas | Isi |
|---|---|
| index.html | Halaman eksplorasi, pengujian, panduan dan studi kasus |
| styles.css dan simpul.svg | Tampilan dan ikon Simpul |
| dfs.js | Pembentukan graf serta kedua implementasi DFS |
| app.js | Form, peta, jalur, tabel langkah dan navigasi |
| benchmark.js | Pengukuran waktu, grafik, interpretasi dan ekspor CSV |
| data/facebook.js | Baris daftar sisi dari dataset resmi |

## Sumber data

Stanford SNAP, [Social circles: Facebook](https://snap.stanford.edu/data/ego-Facebook.html). Data berasal dari facebook_combined.txt.gz. J. McAuley dan J. Leskovec, Learning to Discover Social Circles in Ego Networks, NIPS 2012.
