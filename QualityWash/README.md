# Kalite - Yıkama Modülü (Real Solutions Projesi)

Yıkama sonrası ürünlerin kalite kontrolünü yapan web uygulaması.

- **Veritabanı:** MS SQL Server (LocalDB) – tablolar ilk çalıştırmada kendiliğinden oluşur
- **Backend:** .NET 10, çok katmanlı mimari (Entities, DataAccess, Business, WebAPI), JWT ile giriş
- **Frontend:** Angular 22 + Angular Material, Türkçe / İngilizce dil desteği

> Not: Ödevde önerilen Dev Architecture (.NET 5) kullanılmadı. Kullanıcı, rol, grup ve yetkilendirme yapısı proje içinde sıfırdan yazıldı; backend .NET 10 üzerindedir.

## Kurulum

1. `QualityWash` klasörünü (backend) ve `quality-client` klasörünü (Angular) bilgisayara çıkar.
2. Backend: `QualityWash` klasöründe `dotnet run --project WebAPI --launch-profile http`
   (adres: http://localhost:5260). İlk çalıştırmada `QualityWashDb` veritabanı, tablolar, admin kullanıcısı ve örnek veriler oluşturulur.
3. Frontend: `quality-client` klasöründe önce `npm install`, sonra `npx ng serve`
   (adres: http://localhost:4200).

Bağlantı cümlesi: `WebAPI/appsettings.json` → `ConnectionStrings:Default`

## Giriş bilgileri

| Kullanıcı | Şifre | Rol | Grup |
|---|---|---|---|
| admin | Admin123! | Admin | – |
| operator1 / operator2 | Op12345 | User | Machine Operator |
| supervisor1 | Sup12345 | User | Section Supervisor |
| user1 | User1234 | User | – |

## Sayfa yetkileri

| Sayfa | Admin | User |
|---|---|---|
| Kontroller (liste) ve Yeni Kontrol (kontrol sayfası) | ✓ | ✓ |
| Order, Makine, Hata tanımlama | ✓ | – |
| Kullanıcılar, Gruplar, Roller | ✓ | – |

## Veritabanı

Tüm tablolarda `Id, CreatedUserId, CreatedDate, LastUpdatedUserId, LastUpdatedDate, Status, IsDeleted` kolonları vardır (`BaseEntity`).
Silme işlemi **soft delete**: kayıt silinmez, `IsDeleted = true` yapılır ve ekranda gösterilmez.

Tablolar: Users, Roles, UserRoles, Groups, UserGroups, Orders, Machines, Defects, Inspections, InspectionDefects.

## Uygulanan kurallar

- Order numarası oluşturulduktan sonra değiştirilemez (silinen order numarası da tekrar kullanılamaz).
- Makine türü: Yıkama / Kurutma / Sıkma. Kontrol sayfasında her seçim kendi türündeki makineleri listeler.
- Makineci ve Bölüm Sorumlusu listeleri, "Machine Operator" ve "Section Supervisor" gruplarındaki kişilerden gelir.
- Order seçilince model adı ve kumaş cinsi otomatik dolar (değiştirilebilir). Tüm alanlar zorunludur.
- "Kontrole Başla" ile kronometre başlar; kontrol bitince durur ve süre veritabanına yazılır.
- Hata kutucuğuna her tıklama veritabanına kaydedilir (bir tıklama = bir pantolon). Kontrol edilen adet toplam adedi geçemez.
- İlk hata büyük kutu, diğerleri 3 sütun. Hata: kırmızı çerçeve, hata olmayan: yeşil çerçeve. Kutu rengi hata tanımındaki renk kodudur.
- Hata olmayan tanımların yüzdesi her zaman 0'dır.
- Bitirmek için kontrol edilen adet, toplam adedin en az %10'u olmalıdır.
- Toplam hata yüzdesi %15'ten küçükse "Geçti", değilse "Kaldı".
- Bölüm sorumlusu notu en fazla 250 karakter.
- 3 bitirme butonu: Tamamlama Kontrole Gönder, Tamire Gönder, Sevk Et. Sonrasında "Kayıt başarılı" pop-up'ı: Anasayfaya Dön / Bu Sayfada Kal (kronometre kaldığı yerden devam eder).

## Varsayımlar

- Dokümanda yazmadığı için kontrol sayfasına "Bölüm" (Zemin, Random, E-flow, Nötr) seçimi eklendi; hata kutucukları seçilen bölüme göre gelir.
- Hata yüzdesi = hata adedi / kontrol edilen adet.
- Tablodaki "Sil" o hatanın tüm adedini siler.
- Kronometre sayfa yenilenirse sıfırlanır (kontrol kaydı ve hatalar veritabanında kalır).
