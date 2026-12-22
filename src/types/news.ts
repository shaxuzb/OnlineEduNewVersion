export interface NewsItem {
  id: number;
  title: string;
  body: string;
  newsType: number;
  scopeType: number;
  isPinned: boolean;
  isPublished: boolean;
  createdAt: string;
  publishedAt: string | null;
}

export interface NewsResponse {
  items: NewsItem[];
  total: number;
}
