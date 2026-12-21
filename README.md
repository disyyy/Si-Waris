# ⚖️ Si-Waris: Solusi Pembagian Waris untuk Umat

Kalkulator **waris Islam (faraid)** berbasis web. Pengguna memasukkan harta, utang, wasiat, dan daftar ahli waris, lalu Si-Waris menghitung bagian masing-masing sesuai syariat dan menyiapkan laporan yang siap dicetak. Ada juga kalkulator bagi hasil syariah (mudharabah, musyarakah).

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Tests](https://github.com/disyyy/si-waris/actions/workflows/test.yml/badge.svg)

![Hasil perhitungan](docs/result.png)

## ✨ Fitur

- **Perhitungan waris** untuk 12 jenis ahli waris: suami, istri, anak, cucu (dari anak laki-laki), ayah, ibu, kakek, nenek, saudara kandung
- Menangani **hijab** (ahli waris terhalang), **furudh** (bagian pasti), **ashabah** (sisa), **'aul**, **radd**, takmilah, ashabah ma'al ghair, dan kasus **Umariyyatain**
- Validasi syariat: utang dibayar dulu, wasiat maksimal 1/3 harta bersih
- **Laporan siap cetak** dengan tanggal Masehi & Hijriah
- Kalkulator **mudharabah**, **musyarakah**, dan bagi hasil
- Halaman edukasi: landasan Al-Qur'an, syariat waris, dan panduan penggunaan
- Mode gelap, responsif, data tersimpan di `localStorage`

## 🧮 Mesin Faraid & Pengujian

Logika perhitungan dipisahkan ke [`faraid.js`](faraid.js), sebuah fungsi murni tanpa DOM yang memakai **pecahan eksak** agar 'aul dan radd presisi. Mesin ini diuji dengan **19 kasus faraid baku** di [`faraid.test.js`](faraid.test.js), dan test-nya otomatis dijalankan GitHub Actions di setiap push.

```bash
npm test     # node --test
```

| Contoh kasus | Hasil |
|---|---|
| Suami + Ibu + Ayah (Umariyyatain) | Suami 1/2, Ibu 1/3 sisa = 1/6, Ayah 1/3 |
| Suami + 2 Saudara Perempuan ('aul) | Suami 3/7, Saudara Perempuan 4/7 |
| Anak Perempuan + Ibu (radd) | Anak Perempuan 3/4, Ibu 1/4 |
| Anak Perempuan + Cucu Perempuan + Ayah | 1/2, 1/6 (takmilah), Ayah 1/6 + sisa |

**Ketentuan yang dipakai:** pendapat jumhur ulama. Kakek diperlakukan seperti ayah sehingga menghalangi saudara (pendapat Abu Bakar ash-Shiddiq / mazhab Hanafi). Sisa harta dikembalikan ke suami/istri bila tidak ada ahli waris lain, sejalan dengan Kompilasi Hukum Islam. Untuk kasus yang lebih kompleks (saudara seayah/seibu, dzawil arham), konsultasikan dengan ahli faraid.

## 🚀 Menjalankan

Buka `index.html` di browser. Tidak perlu instalasi atau build.

## 👥 Tim

Proyek kelompok mata kuliah **MPPL**, dikembangkan dengan metode Waterfall.

| Peran | Anggota |
|---|---|
| Project Manager | Yildi Andriana |
| System Analyst | **Yan Syafiq Albari**, Yoga Dwi Prayoga |
| UI/UX Designer | Shandy M. Yusuf, Tri Febriansah |
| Frontend Developer | Yildi Andriana, Suma Renata Wijaya |
| QA/Tester & Dokumentator | Sidik Abdul Zabar |

**Versi 1.3** (repositori ini): mesin perhitungan ditulis ulang dan diuji oleh Syafiq Albari. Versi sebelumnya salah menghitung beberapa kasus, misalnya ayah mendapat 0 pada kasus *suami + ayah*, dan anak perempuan tunggal mengambil seluruh harta.

## 👤 Maintainer

**Syafiq Albari** · [GitHub](https://github.com/disyyy) · [LinkedIn](https://www.linkedin.com/in/syafiqalbariii99/)
