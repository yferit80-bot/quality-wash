import { Injectable, signal } from '@angular/core';

export type Lang = 'tr' | 'en';
const STORAGE_KEY = 'quality-wash-lang';

// Every word on the site is defined in both languages here.
const EN: Record<string, string> = {
  'app.title': 'Quality - Washing Module',
  'nav.inspections': 'Inspections',
  'nav.newInspection': 'New Inspection',
  'nav.orders': 'Orders',
  'nav.machines': 'Machines',
  'nav.defects': 'Defects',
  'nav.users': 'Users',
  'nav.groups': 'Groups',
  'nav.roles': 'Roles',
  'nav.logout': 'Logout',

  'common.add': 'Add',
  'common.update': 'Update',
  'common.cancel': 'Cancel',
  'common.edit': 'Edit',
  'common.delete': 'Delete',
  'common.saved': 'Saved',
  'common.deleted': 'Deleted',
  'common.yes': 'Yes',
  'common.no': 'No',
  'common.id': 'Id',
  'common.name': 'Name',
  'common.builtIn': 'built-in',
  'common.active': 'Active',
  'common.status': 'Status',
  'common.confirmDelete': 'Do you want to delete this record?',
  'common.ok': 'OK',

  'login.title': 'Login',
  'login.username': 'Username',
  'login.password': 'Password',
  'login.button': 'Login',
  'login.invalid': 'Invalid username or password.',

  'orders.title': 'Order Definition',
  'orders.number': 'Order number',
  'orders.model': 'Model name',
  'orders.fabric': 'Fabric type',
  'orders.numberLocked': 'The order number cannot be changed.',

  'machines.title': 'Machine Definition',
  'machines.name': 'Machine name',
  'machines.type': 'Machine type',

  'defects.title': 'Defect Definition',
  'defects.name': 'Defect name',
  'defects.isDefect': 'Is it a defect?',
  'defects.sortOrder': 'Sort order',
  'defects.section': 'Section',
  'defects.color': 'Color code',

  'users.title': 'Users',
  'users.username': 'Username',
  'users.fullName': 'Full name',
  'users.email': 'Email',
  'users.password': 'Password',
  'users.newPassword': 'New password (leave empty to keep)',
  'users.roles': 'Roles',
  'users.groups': 'Groups',
  'groups.title': 'Groups',
  'groups.name': 'Group name',
  'roles.title': 'Roles',
  'roles.name': 'Role name',

  'list.title': 'Inspections',
  'list.empty': 'There is no inspection yet.',
  'list.date': 'Date',
  'list.order': 'Order',
  'list.model': 'Model',
  'list.section': 'Section',
  'list.shift': 'Shift',
  'list.operator': 'Machine operator',
  'list.supervisor': 'Section supervisor',
  'list.total': 'Total',
  'list.checked': 'Checked',
  'list.defectPercent': 'Defect %',
  'list.result': 'Result',
  'list.decision': 'Decision',
  'list.duration': 'Duration',
  'list.inProgress': 'In progress',

  'insp.title': 'Quality Control',
  'insp.order': 'Order',
  'insp.washing': 'Washing machine',
  'insp.drying': 'Drying machine',
  'insp.squeezing': 'Squeezing machine',
  'insp.operator': 'Machine operator',
  'insp.supervisor': 'Section supervisor',
  'insp.section': 'Section',
  'insp.model': 'Model name',
  'insp.fabric': 'Fabric type',
  'insp.totalQty': 'Total quantity',
  'insp.branda': 'Branda number',
  'insp.shift': 'Shift',
  'insp.day': 'Day',
  'insp.night': 'Night',
  'insp.start': 'Start Inspection',
  'insp.allRequired': 'All fields are required.',
  'insp.headTotal': 'Total quantity',
  'insp.headOrder': 'Order number',
  'insp.headChecked': 'Checked quantity',
  'insp.headDefective': 'Defective quantity',
  'insp.timer': 'Time',
  'insp.tableDefect': 'Defect',
  'insp.tableCount': 'Count',
  'insp.tablePercent': 'Percent',
  'insp.tableDelete': 'Delete',
  'insp.totalDefects': 'Total defects',
  'insp.noItems': 'No defect selected yet.',
  'insp.note': 'Section supervisor evaluation',
  'insp.finishFinal': 'Send to Final Inspection',
  'insp.finishRepair': 'Send to Repair',
  'insp.finishShip': 'Ship',
  'insp.successTitle': 'Record saved successfully',
  'insp.resultLabel': 'Result',
  'insp.goHome': 'Go to Home Page',
  'insp.stay': 'Stay on This Page',
  'insp.maxReached': 'All products are checked.',

  'enum.MachineType.Washing': 'Washing',
  'enum.MachineType.Drying': 'Drying',
  'enum.MachineType.Squeezing': 'Squeezing',
  'enum.Section.Ground': 'Ground',
  'enum.Section.Random': 'Random',
  'enum.Section.EFlow': 'E-flow',
  'enum.Section.Neutral': 'Neutral',
  'enum.Shift.Day': 'Day',
  'enum.Shift.Night': 'Night',
  'enum.Decision.SendToFinalInspection': 'Sent to final inspection',
  'enum.Decision.SendToRepair': 'Sent to repair',
  'enum.Decision.Ship': 'Shipped',
  'enum.Result.Passed': 'Passed',
  'enum.Result.Failed': 'Failed',
};

const TR: Record<string, string> = {
  'app.title': 'Kalite - Yıkama Modülü',
  'nav.inspections': 'Kontroller',
  'nav.newInspection': 'Yeni Kontrol',
  'nav.orders': 'Orderlar',
  'nav.machines': 'Makineler',
  'nav.defects': 'Hatalar',
  'nav.users': 'Kullanıcılar',
  'nav.groups': 'Gruplar',
  'nav.roles': 'Roller',
  'nav.logout': 'Çıkış',

  'common.add': 'Ekle',
  'common.update': 'Güncelle',
  'common.cancel': 'Vazgeç',
  'common.edit': 'Düzenle',
  'common.delete': 'Sil',
  'common.saved': 'Kaydedildi',
  'common.deleted': 'Silindi',
  'common.yes': 'Evet',
  'common.no': 'Hayır',
  'common.id': 'Id',
  'common.name': 'Ad',
  'common.builtIn': 'hazır kayıt',
  'common.active': 'Aktif',
  'common.status': 'Durum',
  'common.confirmDelete': 'Bu kaydı silmek istiyor musun?',
  'common.ok': 'Tamam',

  'login.title': 'Giriş',
  'login.username': 'Kullanıcı adı',
  'login.password': 'Şifre',
  'login.button': 'Giriş Yap',
  'login.invalid': 'Kullanıcı adı veya şifre hatalı.',

  'orders.title': 'Order Tanımlama',
  'orders.number': 'Order numarası',
  'orders.model': 'Model adı',
  'orders.fabric': 'Kumaş cinsi',
  'orders.numberLocked': 'Order numarası değiştirilemez.',

  'machines.title': 'Makine Tanımlama',
  'machines.name': 'Makine adı',
  'machines.type': 'Makine cinsi',

  'defects.title': 'Hata Tanımlama',
  'defects.name': 'Hata adı',
  'defects.isDefect': 'Hata mı?',
  'defects.sortOrder': 'Sıra numarası',
  'defects.section': 'Bölüm',
  'defects.color': 'Renk kodu',

  'users.title': 'Kullanıcılar',
  'users.username': 'Kullanıcı adı',
  'users.fullName': 'Ad soyad',
  'users.email': 'E-posta',
  'users.password': 'Şifre',
  'users.newPassword': 'Yeni şifre (boş bırakırsan değişmez)',
  'users.roles': 'Roller',
  'users.groups': 'Gruplar',
  'groups.title': 'Gruplar',
  'groups.name': 'Grup adı',
  'roles.title': 'Roller',
  'roles.name': 'Rol adı',

  'list.title': 'Kontroller',
  'list.empty': 'Henüz kontrol yok.',
  'list.date': 'Tarih',
  'list.order': 'Order',
  'list.model': 'Model',
  'list.section': 'Bölüm',
  'list.shift': 'Vardiya',
  'list.operator': 'Makineci',
  'list.supervisor': 'Bölüm sorumlusu',
  'list.total': 'Toplam',
  'list.checked': 'Kontrol edilen',
  'list.defectPercent': 'Hata %',
  'list.result': 'Sonuç',
  'list.decision': 'Karar',
  'list.duration': 'Süre',
  'list.inProgress': 'Devam ediyor',

  'insp.title': 'Kalite Kontrol',
  'insp.order': 'Order',
  'insp.washing': 'Yıkama makinesi',
  'insp.drying': 'Kurutma makinesi',
  'insp.squeezing': 'Sıkma makinesi',
  'insp.operator': 'Makineci adı',
  'insp.supervisor': 'Bölüm sorumlusu adı',
  'insp.section': 'Bölüm',
  'insp.model': 'Model adı',
  'insp.fabric': 'Kumaş cinsi',
  'insp.totalQty': 'Toplam ürün adet',
  'insp.branda': 'Branda numarası',
  'insp.shift': 'Vardiya',
  'insp.day': 'Gündüz',
  'insp.night': 'Gece',
  'insp.start': 'Kontrole Başla',
  'insp.allRequired': 'Tüm alanları doldurmak zorunludur.',
  'insp.headTotal': 'Toplam ürün adet',
  'insp.headOrder': 'Order numarası',
  'insp.headChecked': 'Kontrol edilen ürün adet',
  'insp.headDefective': 'Hatalı ürün adet',
  'insp.timer': 'Süre',
  'insp.tableDefect': 'Hata ismi',
  'insp.tableCount': 'Adet',
  'insp.tablePercent': 'Yüzde',
  'insp.tableDelete': 'Sil',
  'insp.totalDefects': 'Toplam hata',
  'insp.noItems': 'Henüz hata seçilmedi.',
  'insp.note': 'Bölüm Sorumlusu Değerlendirme',
  'insp.finishFinal': 'Tamamlama Kontrole Gönder',
  'insp.finishRepair': 'Tamire Gönder',
  'insp.finishShip': 'Sevk Et',
  'insp.successTitle': 'Kayıt başarılı',
  'insp.resultLabel': 'Sonuç',
  'insp.goHome': 'Anasayfaya Dön',
  'insp.stay': 'Bu Sayfada Kal',
  'insp.maxReached': 'Tüm ürünler kontrol edildi.',

  'enum.MachineType.Washing': 'Yıkama',
  'enum.MachineType.Drying': 'Kurutma',
  'enum.MachineType.Squeezing': 'Sıkma',
  'enum.Section.Ground': 'Zemin',
  'enum.Section.Random': 'Random',
  'enum.Section.EFlow': 'E-flow',
  'enum.Section.Neutral': 'Nötr',
  'enum.Shift.Day': 'Gündüz',
  'enum.Shift.Night': 'Gece',
  'enum.Decision.SendToFinalInspection': 'Tamamlama kontrole gönderildi',
  'enum.Decision.SendToRepair': 'Tamire gönderildi',
  'enum.Decision.Ship': 'Sevk edildi',
  'enum.Result.Passed': 'Geçti',
  'enum.Result.Failed': 'Kaldı',
};

// Server messages (English) -> Turkish
const SERVER_TR: Record<string, string> = {
  'Invalid username or password.': 'Kullanıcı adı veya şifre hatalı.',
  'The data is invalid or conflicts with an existing record.': 'Veri geçersiz ya da mevcut bir kayıtla çakışıyor.',
  'Built-in records cannot be changed.': 'Hazır kayıtlar değiştirilemez.',
  'Built-in records cannot be deleted.': 'Hazır kayıtlar silinemez.',
  'Name is required.': 'Ad zorunludur.',
  'This name already exists.': 'Bu ad zaten var.',
  'This order number already exists.': 'Bu order numarası zaten var.',
  'The order number cannot be changed.': 'Order numarası değiştirilemez.',
  'Order number is required.': 'Order numarası zorunludur.',
  'Model name is required.': 'Model adı zorunludur.',
  'Fabric type is required.': 'Kumaş cinsi zorunludur.',
  'Machine name is required.': 'Makine adı zorunludur.',
  'Machine type is invalid (Washing, Drying or Squeezing).': 'Makine cinsi geçersiz (Yıkama, Kurutma veya Sıkma olmalı).',
  'Defect name is required.': 'Hata adı zorunludur.',
  'Sort order must be 1 or more.': 'Sıra numarası 1 veya daha büyük olmalı.',
  'Section is invalid.': 'Bölüm geçersiz.',
  'Color code must look like #ff8800.': 'Renk kodu #ff8800 gibi olmalı.',
  'This username is already taken.': 'Bu kullanıcı adı zaten alınmış.',
  'One or more roles do not exist.': 'Seçilen rollerden biri veya birkaçı yok.',
  'One or more groups do not exist.': 'Seçilen gruplardan biri veya birkaçı yok.',
  'You cannot remove your own Admin role.': 'Kendi Admin rolünü kaldıramazsın.',
  'You cannot deactivate your own account.': 'Kendi hesabını pasif yapamazsın.',
  'You cannot delete your own account.': 'Kendi hesabını silemezsin.',
  'Username is required.': 'Kullanıcı adı zorunludur.',
  'Full name is required.': 'Ad soyad zorunludur.',
  'A user must have at least one role.': 'Kullanıcının en az bir rolü olmalı.',
  'Total quantity must be greater than 0.': 'Toplam ürün adet 0\'dan büyük olmalı.',
  'Branda number is required.': 'Branda numarası zorunludur.',
  'Shift is invalid.': 'Vardiya geçersiz.',
  'Order not found.': 'Order bulunamadı.',
  'Washing machine is invalid.': 'Yıkama makinesi geçersiz.',
  'Drying machine is invalid.': 'Kurutma makinesi geçersiz.',
  'Squeezing machine is invalid.': 'Sıkma makinesi geçersiz.',
  'Inspection not found.': 'Kontrol bulunamadı.',
  'Defect not found.': 'Hata bulunamadı.',
  'This defect does not belong to the section of this inspection.': 'Bu hata, kontrolün bölümüne ait değil.',
  'Checked quantity cannot be more than the total quantity.': 'Kontrol edilen adet, toplam ürün adetini geçemez.',
  'Decision is invalid.': 'Karar geçersiz.',
  'The note can be at most 250 characters.': 'Not en fazla 250 karakter olabilir.',
  'Cannot reach the server. Is the API running?': 'Sunucuya ulaşılamıyor. API çalışıyor mu?',
  'You do not have permission for this action.': 'Bu işlem için yetkin yok.',
  'An unexpected error occurred.': 'Beklenmeyen bir hata oluştu.',
};

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly lang = signal<Lang>(this.load());

  t(key: string): string {
    const dict = this.lang() === 'tr' ? TR : EN;
    return dict[key] ?? key;
  }

  // Translates enum values: enumName('Section', 'Ground')
  e(enumName: string, value: string | null | undefined): string {
    return value ? this.t(`enum.${enumName}.${value}`) : '';
  }

  // Translates a message that came from the server
  error(message: string): string {
    if (this.lang() === 'en') return message;
    if (SERVER_TR[message]) return SERVER_TR[message];

    // Messages with numbers or names inside
    let m = /^Password must be at least (\d+) characters\.$/.exec(message);
    if (m) return `Şifre en az ${m[1]} karakter olmalı.`;

    m = /^At least (\d+)% of the total quantity must be checked\. Checked: (\d+), total: (\d+)\.$/.exec(message);
    if (m) return `Toplam ürün adedinin en az %${m[1]} kadarı kontrol edilmeli. Kontrol edilen: ${m[2]}, toplam: ${m[3]}.`;

    m = /^The selected person is not in the "(.+)" group\.$/.exec(message);
    if (m) return `Seçilen kişi "${m[1]}" grubunda değil.`;

    return message;
  }

  toggle() {
    const next: Lang = this.lang() === 'tr' ? 'en' : 'tr';
    this.lang.set(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  }

  private load(): Lang {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'tr';
    } catch {
      return 'tr';
    }
  }
}
