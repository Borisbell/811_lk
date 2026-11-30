import { importedAsset } from './importedState';
import { SCHOOL_PRODUCTS } from '../schoolProducts';

export type CompareGame = { name: string; title?: string; src: string; subject: string };

export const newGames: CompareGame[] = SCHOOL_PRODUCTS.map(product => ({
  name: product.title,
  subject: product.subject,
  src: `${import.meta.env.BASE_URL}images/${product.artwork}`,
}));

export const olympiads = [
  { title: '«Новогодняя олимпиада»', art: importedAsset('5657-55222-imgImage2090012760.png'), subject: '' },
  { title: '«Ближе к Дальнему»', art: importedAsset('5657-55222-imgImage2090012761.png'), subject: '' },
  { title: '«Безопасные дороги»', art: importedAsset('5657-55222-imgImage2090012758.png'), subject: 'Дороги' },
  { title: '«Москва — моя столица»', art: importedAsset('5657-55222-imgImage2090012762.png'), subject: 'Москва' },
];
export const OLYMPIAD_DATES = '27 октября — 28 декабря';
