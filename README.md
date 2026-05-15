# Interactive SVM (Support Vector Machine) Visualizer

Sebuah visualisasi interaktif berbasis web untuk mendemonstrasikan cara kerja algoritma Support Vector Machine (SVM) secara real-time. Proyek ini dibangun dengan tujuan edukasi untuk mempermudah pemahaman mengenai konsep dasar machine learning seperti hyperplane, margin, dan iterasi gradient descent melalui pendekatan visual yang responsif.

## Gambaran Umum

Proyek ini dibangun murni menggunakan HTML5, CSS3, dan Vanilla JavaScript tanpa bergantung pada pustaka machine learning eksternal. Visualisasi grafis dirender menggunakan p5.js, sementara animasi antarmuka ditangani oleh GSAP. Model SVM yang diimplementasikan dirancang dari awal agar dapat mengeksekusi perhitungan matematis kompleks secara efisien langsung di browser pengguna.

Aplikasi ini berfokus pada interaktivitas, di mana pengguna dapat mendistribusikan sampel data dari dua kelas yang berbeda di atas kanvas. Setelah data siap, pengguna dapat memicu proses pelatihan model. Algoritma kemudian akan menampilkan proses bagaimana model menyesuaikan bobot secara bertahap untuk menemukan hyperplane pemisah yang optimal. Titik-titik data terluar yang bersinggungan langsung dengan garis batas akan disorot secara otomatis sebagai Support Vectors.

## Panduan Penggunaan

Aplikasi ini beroperasi sepenuhnya di sisi klien (client-side) dan tidak memerlukan instalasi dependensi, Node.js, maupun local server. Untuk menjalankannya, cukup buka file `index.html` menggunakan peramban web modern (seperti Chrome, Edge, atau Firefox).

Di dalam panel kontrol, pengguna dapat memilih kelas data dan mengeklik area kanvas untuk menempatkan titik koordinat. Algoritma mewajibkan setidaknya ada satu titik dari masing-masing kelas. Setelah syarat ini terpenuhi, tombol "Analyze & Train" akan muncul untuk memulai kalkulasi batas keputusan (decision boundary). Selain itu, tersedia fitur "Auto-Play Demo" untuk menjalankan simulasi penyebaran data secara otomatis.

## Implementasi Matematis

Logika inti model mensimulasikan Linear SVM menggunakan metode Batch Gradient Descent yang bertujuan untuk meminimalisir nilai Hinge Loss, dengan tambahan komponen L2 Regularization untuk memaksimalkan lebar margin. 

Guna menjamin stabilitas konvergensi dan simetri matematis terlepas dari letak penempatan titik di layar, algoritma ini secara dinamis menerapkan teknik prapemrosesan (Data Centering) sebelum memulai putaran iterasi. Fungsi kerugian yang dioptimalkan dalam algoritma ini dirumuskan sebagai:

L = 1/2 * λ * ||w||² + (1/n) * Σ max(0, 1 - y_i * (w·x_i + b))

Vektor bobot (w) dan bias (b) yang dihasilkan pada akhir proses pelatihan kemudian ditransformasikan kembali dari ruang model matematis ke sistem koordinat layar p5.js untuk merender hyperplane solid beserta garis batas marginnya dengan presisi tinggi.
