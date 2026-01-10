# Fluvex Proje Mimarisi

Bu belge, Kanban tabanlı bir proje yönetim uygulaması olan Fluvex projesinin teknik bir özetini sunar. Teknoloji yığınını, mimari kalıpları, dizin yapısını ve veri akışını kapsar.

## 1. Teknoloji Yığını

*   **Frontend Framework:** React 19 (Fonksiyonel Bileşenler, Hook'lar)
*   **Dil:** TypeScript (Strict Mod)
*   **Build Aracı:** Vite
*   **Durum Yönetimi (State Management):** Zustand
*   **Stillendirme:** Tailwind CSS v4
*   **Backend / Veritabanı:** Firebase (Firestore, Authentication)
*   **Sürükle & Bırak:** @dnd-kit (Core, Sortable, Modifiers)
*   **Yönlendirici (Router):** React Router v7
*   **Bildirimler:** React Hot Toast

## 2. Mimari Tasarım

Proje, endişelerin (concerns) ayrı katmanlara ayrıldığı, **Clean Architecture** (Temiz Mimari) ilhamlı bir yaklaşımı takip eder. Bu, sürdürülebilirliği, test edilebilirliği ve ölçeklenebilirliği sağlar.

### Katmanlar

1.  **UI Katmanı (Bileşenler & Sayfalar):**
    *   Kullanıcı arayüzünü oluşturmaktan sorumludur.
    *   Yalnızca Özel Hook'lar ve Store'lar ile etkileşime girer.
    *   Doğrudan iş mantığı veya API çağrıları *içermez*.
        *   *Örnek:* `BoardPage.tsx`, `TaskCard.tsx`

2.  **Durum Yönetim Katmanı (Store'lar & Hook'lar):**
    *   **Zustand** tarafından yönetilir.
    *   Frontend uygulamasının "Beyni" olarak hareket eder.
    *   Uygulama durumunu yönetir (örn. `tasks`, `currentTeam`, `user`).
    *   İş mantığını içerir (örn. Optimistik UI güncellemeleri).
    *   Veri kalıcılığı için Repository Katmanını çağırır.
        *   *Örnek:* `useTaskStore.ts`, `useKanbanDragDrop.ts`

3.  **Repository Katmanı (Veri Erişimi):**
    *   Harici veri kaynağı (Firebase) ile etkileşimi soyutlar.
    *   Backend uygulamalarının kolayca değiştirilebilmesine (dependency inversion) olanak tanıyan **Arayüzler** (`IInterface`) tarafından tanımlanır.
    *   Veritabanı formatı ile uygulama domain modelleri arasındaki veri dönüşümlerini yönetir.
        *   *Örnek:* `FirebaseTaskRepository.ts`, `ITaskRepository`'yi uygular.

4.  **Domain (Tipler):**
    *   Uygulama genelinde paylaşılan temel veri yapılarını ve tiplerini tanımlar.
        *   *Örnek:* `Task`, `User`, `Team` arayüzleri.

### Veri Akışı Örneği: Bir Görevi Taşıma

1.  **Kullanıcı Eylemi:** Kullanıcı `BoardPage` içinde bir görevi sürükler.
2.  **Hook:** `useKanbanDragDrop` yeni sıralamayı hesaplar.
3.  **Store (Optimistik):** `useTaskStore.updateTaskOrders` çağrılır. Değişikliği UI'da yansıtmak için yerel durumu *hemen* günceller.
4.  **Repository:** `useTaskStore`, `FirebaseTaskRepository.updateTaskOrders` metodunu çağırır.
5.  **Veritabanı:** Firebase, Firestore'daki belgeleri güncellemek için bir Batch Write (Toplu Yazma) işlemi yürütür.
6.  **Geri Alma (Hata Durumunda):** Eğer Firestore işlemi başarısız olursa, Store hatayı yakalar ve yerel durumu eski haline getirir (Revert).

## 3. Dizin Yapısı

```
src/
├── components/                 # Yeniden kullanılabilir UI bileşenleri
│   ├── kanban/                 # Kanban'a özgü bileşenler (Column, Card)
│   ├── modals/                 # Modal diyalogları (CreateTask, Edit, vb.)
│   ├── ui/                     # Genel UI öğeleri (Button, Input)
│   ├── Sidebar.tsx             # Ana navigasyon
│   └── TopBar.tsx              # Üst bilgi & arama
│
├── config/                     # Konfigürasyon dosyaları
│   └── firebaseConfig.ts       # Firebase başlatma & anahtarlar
│
├── hooks/                      # Özel React Hook'ları
│   ├── useKanbanDragDrop.ts    # İzole edilmiş karmaşık DnD mantığı
│   ├── useTeamMembers.ts       # Üyeleri getirmek/önbelleğe almak için Hook
│   └── useUserMap.ts           # Kullanıcı ID'lerini isimlere çözümlemek için Hook
│
├── pages/                      # Ana rota sayfaları
│   ├── BoardPage.tsx           # Kanban panosu görünümü
│   ├── LoginPage.tsx           # Giriş ekranı
│   ├── RegisterPage.tsx        # Kayıt ekranı
│   └── RepositoryPage.tsx      # Notlar/Depo görünümü
│
├── repositories/               # Veri Erişim Katmanı (Data Access Layer)
│   ├── firebase/               # Firebase implementasyonları
│   │   ├── FirebaseTaskRepository.ts
│   │   └── FirebaseTaskLockRepository.ts
│   └── interfaces/             # Soyut arayüzler (Sözleşmeler)
│       ├── ITaskRepository.ts
│       └── ITaskLockRepository.ts
│
├── stores/                     # Global Durum (Zustand)
│   ├── authStore.ts            # Kullanıcı oturum durumu
│   ├── taskStore.ts            # Görevler & Optimistik UI mantığı
│   └── teamStore.ts            # İşbirlikçi takım durumu
│
├── types/                      # TypeScript tanımları
│   └── index.ts                # Paylaşılan arayüzler (Task, Team, User)
│
├── App.tsx                     # Kök bileşen & Yönlendirme
├── main.tsx                    # Giriş noktası
└── index.css                   # Tailwind globalleri & fontlar
```

## 4. Temel Özelliklerin Uygulanışı

### Optimistik UI (İyimser Arayüz)
`taskStore.ts` içinde uygulanmıştır. Durum değiştiren bir eylem (örneğin `updateTaskOrders`) gerçekleştiğinde:
1.  Hedef durum hesaplanır ve `set()` aracılığıyla uygulanır.
2.  Asenkron veritabanı çağrısı yapılır.
3.  Asenkron çağrı başarısız olursa, bir `onError` işleyicisi bir geri alma (veya yeniden getirme) işlemini tetikler ve kullanıcıyı bir toast bildirimi ile uyarır.

### Eşzamanlılık Kilidi (Concurrency Locking)
`FirebaseTaskLockRepository` ve `TaskEditModal` aracılığıyla uygulanmıştır.
*   **Kilitleme:** Firestore'da özel bir `task_locks` koleksiyonu kullanır.
*   **TTL (Yaşam Süresi):** Bir kullanıcı aniden bağlantıyı keserse kilitlenmeleri önlemek için kilitler otomatik olarak sona erer (Repository/UI kontrollerinde mantık işlenir).

### Uygulanan SOLID Prensipleri
*   **Single Responsibility (Tek Sorumluluk):** Mantık (Hook'lar), UI (Bileşenler) ve Veri (Repository'ler) ayrıştırılmıştır.
*   **Open/Closed (Açık/Kapalı):** Mevcut mantığı değiştirmeden yeni repository'ler eklenebilir (örneğin, Supabase'e geçiş yalnızca yeni bir Repository sınıfı gerektirir).
*   **Interface Segregation (Arayüz Ayrımı):** Tek bir dev veri servisi yerine küçük, spesifik arayüzler (`ITaskRepository`).
*   **Dependency Inversion (Bağımlılığın Tersine Çevrilmesi):** Store'lar belirli sınıflara (`FirebaseTaskRepository`) değil, Arayüzlere (`ITaskRepository`) bağımlıdır.
