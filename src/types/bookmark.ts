export interface BookmarkedLesson {
  id: number;
  title: string;
  mavzu: string;
  courseType:
    "algebra" | "geometriya" | "milliy-sertifikat" | "olimpiadaga-kirish";
  courseName: string;
  sectionTitle: string;
  duration?: string;
  bookmarkedAt: string;
}
