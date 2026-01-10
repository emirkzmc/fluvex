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
        *   *Örnek:* `taskStore.ts`, `useKanbanDragDrop.ts`

3.  **Servis Katmanı (İş Mantığı & Auth):**
    *   Kimlik doğrulama, kullanıcı yönetimi gibi karmaşık iş mantığını ve dış API etkileşimlerini soyutlar.
    *   Store'lar tarafından kullanılır.
        *   *Örnek:* `authService.ts`, `userService.ts`, `teamJoinCodeService.ts`

4.  **Repository Katmanı (Veri Erişimi):**
    *   Harici veri kaynağı (Firebase Firestore) ile etkileşimi soyutlar.
    *   Backend uygulamalarının kolayca değiştirilebilmesine olanak tanıyan **Arayüzler** (`IInterface`) tarafından tanımlanır.
    *   Veritabanı formatı ile uygulama domain modelleri arasındaki veri dönüşümlerini yönetir.
        *   *Örnek:* `FirebaseTaskRepository.ts`, `ITaskRepository`

5.  **Domain (Tipler):**
    *   Uygulama genelinde paylaşılan temel veri yapılarını ve tiplerini tanımlar.
        *   *Örnek:* `Task`, `User`, `Team` arayüzleri (`types/index.ts`)

### Veri Akışı Örneği: Bir Görevi Taşıma

1.  **Kullanıcı Eylemi:** Kullanıcı `BoardPage` içinde bir görevi sürükler.
2.  **Hook:** `useKanbanDragDrop` yeni sıralamayı hesaplar.
3.  **Store (Optimistik):** `taskStore.updateTaskOrders` çağrılır. Değişikliği UI'da yansıtmak için yerel durumu *hemen* günceller.
4.  **Repository:** `taskStore`, `FirebaseTaskRepository.updateTaskOrders` metodunu çağırır.
5.  **Veritabanı:** Firebase, Firestore'daki belgeleri güncellemek için bir Batch Write işlemi yürütür.
6.  **Geri Alma (Hata Durumunda):** Eğer Firestore işlemi başarısız olursa, Store hatayı yakalar ve yerel durumu eski haline getirir.

## 3. Dizin Yapısı

```
src/
├── assets/                         # Statik dosyalar
│   └── react.svg
│
├── components/                     # Yeniden kullanılabilir UI bileşenleri
│   ├── backgrounds/                # Arka plan bileşenleri
│   │   ├── GeometricBackground.tsx
│   │   └── Logo.tsx
│   ├── kanban/                     # Kanban'a özgü bileşenler
│   │   ├── KanbanColumn.tsx
│   │   └── TaskCard.tsx
│   ├── modals/                     # Modal diyalogları
│   │   ├── CreateTaskModal.tsx
│   │   ├── ProfileEditModal.tsx
│   │   └── TaskEditModal.tsx
│   ├── AssigneeSelector.tsx
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── MemberCard.tsx
│   ├── Sidebar.tsx
│   └── TopBar.tsx
│
├── config/                         # Konfigürasyon dosyaları
│   └── firebaseConfig.ts
│
├── hooks/                          # Özel React Hook'ları
│   ├── useAuthForm.ts
│   ├── useKanbanDragDrop.ts
│   ├── useNoteForm.ts
│   ├── useTaskForm.ts
│   ├── useTeamMemberManagement.ts
│   ├── useTeamMembers.ts
│   ├── useTeamOperations.ts
│   └── useUserMap.ts
│
├── pages/                          # Ana rota sayfaları
│   ├── BoardPage.tsx
│   ├── CreateTeamPage.tsx
│   ├── JoinTeamPage.tsx
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── RepositoryPage.tsx
│   └── TeamsPage.tsx
│
├── repositories/                   # Veri Erişim Katmanı
│   ├── firebase/                   # Firebase implementasyonları
│   │   ├── FirebaseNoteRepository.ts
│   │   ├── FirebaseTaskLockRepository.ts
│   │   ├── FirebaseTaskRepository.ts
│   │   ├── FirebaseTeamRepository.ts
│   │   └── FirebaseUserRepository.ts
│   └── interfaces/                 # Soyut arayüzler
│       ├── INoteRepository.ts
│       ├── ITaskLockRepository.ts
│       ├── ITaskRepository.ts
│       ├── ITeamRepositories.ts
│       ├── ITeamRepository.ts
│       └── IUserRepository.ts
│
├── routes/                         # Yönlendirme
│   └── ProtectedRoute.tsx
│
├── services/                       # Servis Katmanı
│   ├── authService.ts
│   ├── teamJoinCodeService.ts
│   └── userService.ts
│
├── stores/                         # Global Durum (Zustand)
│   ├── authStore.ts
│   ├── noteStore.ts
│   ├── taskStore.ts
│   └── teamStore.ts
│
├── types/                          # TypeScript tanımları
│   └── index.ts
│
├── utils/                          # Yardımcı fonksiyonlar
│   ├── DateConverter.ts
│   ├── ErrorHandler.ts
│   └── permissions.ts
│
├── App.css
├── App.tsx
├── index.css
└── main.tsx
```

## 4. Temel Özelliklerin Uygulanışı

### Optimistik UI (İyimser Arayüz)
`taskStore.ts` içinde uygulanmıştır. Durum değiştiren bir eylem (örneğin `updateTaskOrders`) gerçekleştiğinde:
1.  Hedef durum hesaplanır ve `set()` aracılığıyla uygulanır.
2.  Asenkron veritabanı çağrısı yapılır.
3.  Asenkron çağrı başarısız olursa, bir `onError` işleyicisi bir geri alma işlemini tetikler ve kullanıcıyı bir toast bildirimi ile uyarır.

### Eşzamanlılık Kilidi (Concurrency Locking)
`FirebaseTaskLockRepository` ve `TaskEditModal` aracılığıyla uygulanmıştır.
*   **Kilitleme:** Firestore'da özel bir `task_locks` koleksiyonu kullanır.
*   **TTL (Yaşam Süresi):** Bir kullanıcı aniden bağlantıyı keserse kilitlenmeleri önlemek için kilitler otomatik olarak sona erer.

### Uygulanan SOLID Prensipleri
*   **Single Responsibility (Tek Sorumluluk):** Mantık (Hook'lar), UI (Bileşenler) ve Veri (Repository'ler) ayrıştırılmıştır.
*   **Open/Closed (Açık/Kapalı):** Mevcut mantığı değiştirmeden yeni repository'ler eklenebilir.
*   **Interface Segregation (Arayüz Ayrımı):** Tek bir dev veri servisi yerine küçük, spesifik arayüzler (`ITaskRepository`, `INoteRepository`, vb.).
*   **Dependency Inversion (Bağımlılığın Tersine Çevrilmesi):** Store'lar belirli sınıflara değil, Arayüzlere bağımlıdır.
