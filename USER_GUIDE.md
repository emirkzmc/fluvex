# Fluvex Kullanım Kılavuzu

**Sürüm:** 1.0  
**Tarih:** 10 Ocak 2026

---

## İçindekiler

1. [Giriş](#1-giris)
2. [Başlarken](#2-baslarken)
    - [2.1 Kayıt ve Giriş](#21-kayit-ve-giris)
    - [2.2 Profil Kurulumu](#22-profil-kurulumu)
3. [Takım Yönetimi](#3-takim-yonetimi)
    - [3.1 Takım Oluşturma](#31-takim-olusturma)
    - [3.2 Mevcut Bir Takıma Katılma](#32-mevcut-bir-takima-katilma)
    - [3.3 Takım Üyelerini ve Rolleri Yönetme](#33-takim-uyelerini-ve-rolleri-yonetme)
4. [Kanban Panosu](#4-kanban-panosu)
    - [4.1 Pano Düzeni](#41-pano-duzeni)
    - [4.2 Görev Oluşturma](#42-gorev-olusturma)
    - [4.3 Görevleri Taşıma (Sürükle & Bırak)](#43-gorevleri-tasima-surukle--birak)
    - [4.4 Düzenleme ve Detaylar](#44-duzenleme-ve-detaylar)
    - [4.5 Optimistik UI Davranışı](#45-optimistik-ui-davranisi)
5. [İşbirliği Özellikleri](#5-isbirligi-ozellikleri)
    - [5.1 Gerçek Zamanlı Senkronizasyon](#51-gercek-zamanli-senkronizasyon)
    - [5.2 Görev Kilitleme (Eşzamanlı Düzenleme)](#52-gorev-kilitleme-eszamanli-duzenleme)
6. [Depo Sistemi (Notlar)](#6-depo-sistemi-notlar)
7. [Sorun Giderme ve Destek](#7-sorun-giderme-ve-destek)

---

## 1. Giriş

Teams için Kanban metodolojisini kullanarak verimli bir şekilde işbirliği yapmalarına yardımcı olmak üzere tasarlanmış modern bir proje yönetim aracı olan **Fluvex**'e hoş geldiniz. Bu kılavuz, görevleri yönetmek, ekip üyeleriyle koordine olmak ve proje ilerlemesini gerçek zamanlı olarak takip etmek için sistemin özelliklerinin nasıl kullanılacağına dair ayrıntılı talimatlar sağlar.

## 2. Başlarken

### 2.1 Kayıt ve Giriş
Fluvex'e erişmek için önce bir hesap oluşturmalısınız.

1.  Uygulama URL'sine gidin.
2.  **"Kayıt Ol"** (Register) düğmesine tıklayın.
3.  Geçerli bir e-posta adresi, bir şifre (en az 6 karakter) ve tam adınızı girin.
4.  **"Kayıt Ol"** (Sign Up) düğmesine tıklayın.
5.  Zaten bir hesabınız varsa, **"Giriş Yap"** (Login) seçeneğini seçin, kimlik bilgilerinizi girin ve **"Giriş Yap"** (Sign In) düğmesine tıklayın.

### 2.2 Profil Kurulumu
Giriş yaptıktan sonra profilinizi kişiselleştirebilirsiniz.

1.  Kenar çubuğunda/üst menüde avatarınıza veya adınıza tıklayın.
2.  **"Profili Düzenle"** (Edit Profile) seçeneğini seçin.
3.  **Görünen Adınızı** güncelleyebilir veya bir **Profil Fotoğrafı** yükleyebilirsiniz.
4.  Güncellemeleri uygulamak için **"Değişiklikleri Kaydet"** (Save Changes) düğmesine tıklayın.

## 3. Takım Yönetimi

Fluvex çalışma alanı merkezlidir. Panoları ve görevleri görüntülemek için bir takıma ait olmalısınız.

### 3.1 Takım Oluşturma
1.  Ana panoda, **"Takım Oluştur"** (Create Team) düğmesini bulun.
2.  Benzersiz bir **Takım Adı** girin.
3.  (İsteğe bağlı) Takım için bir açıklama ekleyin.
4.  **"Oluştur"** (Create) düğmesine tıklayın. Otomatik olarak bu takımın **Sahibi** (Owner) olacaksınız.

### 3.2 Mevcut Bir Takıma Katılma
Bir takıma katılmak için, bir Takım Yöneticisi veya Sahibi tarafından sağlanan bir **Katılım Kodu**'na (Join Code) ihtiyacınız vardır.

1.  Panoda, **"Takıma Katıl"** (Join Team) düğmesine tıklayın.
2.  6 karakterli **Katılım Kodu**'nu girin.
3.  **"Katıl"** (Join) düğmesine tıklayın. Bir **Üye** (Member) olarak ekleneceksiniz.

### 3.3 Takım Üyelerini ve Rolleri Yönetme
*Not: Yalnızca Sahipler ve Yöneticiler (Admins) takım ayarlarını yönetebilir.*

1.  Takımınızın **"Ayarlar"** veya **"Üyeler"** sekmesine gidin.
2.  **Üye Davet Etme:** Ekranda görüntülenen "Katılım Kodu"nu kopyalayın ve çalışma arkadaşlarınızla paylaşın.
3.  **Rolleri Değiştirme:** Listede bir üyeyi bulun, rolünü **Yönetici** (Admin) veya **Üye** (Member) olarak değiştirmek için açılır menüyü kullanın.
    *   **Sahip (Owner):** Tam erişim, takımı silebilir.
    *   **Yönetici (Admin):** Üyeleri ve görevleri yönetebilir.
    *   **Üye (Member):** Görev oluşturabilir, düzenleyebilir ve taşıyabilir.
4.  **Üye Çıkarma:** Bir kullanıcıyı takımdan çıkarmak için adının yanındaki "Kaldır" (Remove) veya "At" (Kick) düğmesine tıklayın.

## 4. Kanban Panosu

Fluvex'in çekirdeği, iş öğelerini sütunlar arasında hareket eden görevler olarak görselleştiren Kanban Panosudur.

### 4.1 Pano Düzeni
Pano üç varsayılan sütundan oluşur:
*   **Yapılacaklar (To Do):** Henüz başlamamış görevler.
*   **Devam Ediyor (In Progress):** Şu anda üzerinde çalışılan görevler.
*   **Tamamlandı (Done):** Tamamlanmış görevler.

### 4.2 Görev Oluşturma
1.  Pano üstündeki veya bir sütun içindeki **"Yeni Görev"** (New Task) veya **"+"** düğmesine tıklayın.
2.  **Başlık:** Görev için kısa bir ad girin (Zorunlu).
3.  **Açıklama:** Ayrıntılı gereksinimler veya notlar ekleyin.
4.  **Atanan:** Görevden sorumlu bir veya daha fazla takım üyesi seçin.
5.  **Öncelik:** *Düşük*, *Orta* veya *Yüksek* olarak ayarlayın.
6.  **Bitiş Tarihi:** Bir son tarih seçin.
7.  **"Görev Oluştur"** (Create Task) düğmesine tıklayın. Görev belirtilen sütunda görünecektir (varsayılan "Yapılacaklar").

### 4.3 Görevleri Taşıma (Sürükle & Bırak)
Bir görevin durumunu veya önceliğini değiştirmek için:
1.  Görev kartına tıklayın ve basılı tutun.
2.  Onu istediğiniz sütuna (örneğin, "Yapılacaklar"dan "Devam Ediyor"a) veya aynı sütun içinde yeni bir konuma sürükleyin.
3.  Fare düğmesini bırakın.
4.  **Optimistik UI:** Değişiklik genellikle anında görünür. Sunucu hareketi reddederse (örneğin, izin sorunları nedeniyle), görev orijinal konumuna geri dönecektir.

### 4.4 Düzenleme ve Detaylar
Bir görevi değiştirmek için:
1.  **Düzenleme Modalı**'nı açmak için herhangi bir görev kartına tıklayın.
2.  Başlık, Açıklama veya Atananlar gibi alanları değiştirin.
3.  Değişiklikleri uygulamak için **"Kaydet"** (Save) düğmesine tıklayın.
4.  Bir görevi silmek için, modal içindeki **"Sil"** (Delete) düğmesine tıklayın (uygun izinler gerekir).

### 4.5 Optimistik UI Davranışı
Fluvex "Optimistic UI" (İyimser Arayüz) güncellemelerini kullanır. Bir eylem gerçekleştirdiğinizde (bir kartı taşımak gibi), sistem başarısını varsayar ve ekranı hemen günceller. Bu, hızlı bir deneyim sağlar.
*   **Başarı:** Bağlantı arka planda sessizce senkronize edilir.
*   **Hata:** Eylem başarısız olursa (örneğin, internet kaybı), sistem değişikliği otomatik olarak geri alır ve bir hata mesajı bildirimi görüntüler.

## 5. İşbirliği Özellikleri

### 5.1 Gerçek Zamanlı Senkronizasyon
Panolarda, görevlerde ve takım ayarlarında yapılan tüm değişiklikler gerçek zamanlı olarak yayınlanır. Diğer takım arkadaşlarınızın yaptığı değişiklikleri görmek için sayfayı yenilemenize gerek yoktur.

### 5.2 Görev Kilitleme (Eşzamanlı Düzenleme)
İki kullanıcı aynı görevi aynı anda düzenlediğinde veri kaybını önlemek için Fluvex bir kilitleme mekanizması uygular.

1.  **Kilit Edinme:** Düzenleme için bir görev açtığınızda, sistem sizin için onu "kilitlemeye" çalışır.
2.  **Başarılı Kilit:** Sorunsuz bir şekilde düzenleme yapabilirsiniz.
3.  **Çakışma Senaryosu:** Başka bir kullanıcı görevi zaten düzenliyorsa:
    *   Bir **"Görev Kilitli"** (Task Locked) uyarı afişi göreceksiniz.
    *   Giriş alanları **devre dışı** (salt okunur) olacaktır.
    *   Görevi şu anda düzenleyen kullanıcının adını göreceksiniz.
4.  **Kilidi Serbest Bırakma:** Modalı kapattığınızda veya değişikliklerinizi kaydettiğinizde kilit otomatik olarak serbest bırakılır. Ayrıca, kalıcı kilitlenmeleri önlemek için 5 dakikalık işlem yapılmadığında otomatik olarak sona erer.

## 6. Depo Sistemi (Notlar)

Depo (Repository) bölümü, proje dokümantasyonu, toplantı notları veya genel bilgiler için ayrılmış bir alandır.

1.  Kenar çubuğundan **"Repository"** bölümüne gidin.
2.  **Not Oluştur:** **"Not Ekle"** (Add Note) düğmesine tıklayın, bir başlık ve içerik girin, ardından kaydedin.
3.  **Düzenle/Görüntüle:** Detayları görüntülemek için kalem simgesine veya not kartına tıklayın.
4.  Notlar tüm ekiple paylaşılır.

## 7. Sorun Giderme ve Destek

**Sorun: Kimse düzenleme yapmadığı halde "Görev Kilitli" mesajı görünüyor.**
*   **Neden:** Bir kullanıcı bir ağ sorunu yaşamış veya kaydetmeden tarayıcısını kapatmış olabilir, bu da "bayat" bir kilit bırakır.
*   **Çözüm:** Sistem kilitleri 5 dakika sonra otomatik olarak temizler. Lütfen kısa bir süre bekleyin ve tekrar deneyin.

**Sorun: Yaptığım değişiklikler kayboldu.**
*   **Neden:** Bu, sunucu eyleminizi reddederse (Optimistic UI geri alma) veya internet bağlantınız kesilirse olabilir.
*   **Çözüm:** İnternet bağlantınızı kontrol edin ve o eylemi gerçekleştirme izniniz olup olmadığını doğrulayın.

**Sorun: Herhangi bir pano göremiyorum.**
*   **Neden:** Bir takıma seçilmemiş olabilirsiniz.
*   **Çözüm:** Kenar çubuğundan veya üst navigasyon menüsünden geçerli bir **Takım** seçtiğinizden emin olun.

---
*Daha fazla teknik destek için lütfen Sistem Yöneticinizle iletişime geçin.*
