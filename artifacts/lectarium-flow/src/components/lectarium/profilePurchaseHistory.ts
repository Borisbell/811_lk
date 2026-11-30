import { catalogCourses } from './catalogCourses';
import { parseCatalogPreviewCount, parseCatalogStage, previewOwnedIds } from './catalogStageState';
import { getCoursePlans } from './coursePlans';
import type { CourseOffer, Purchase, PurchaseMetadata } from './prototypeState';
import type { CourseSubject } from './subjects';
import { courseBillingExamples, type BillingExampleId } from './profileBillingExamples';

export type PurchaseHistoryEntry = PurchaseMetadata & { subject: CourseSubject; title: string; planName?: string; exampleId?: BillingExampleId };

/** Preserve saved transaction metadata; illustrative terms apply only to unsaved preview entries. */
export function profilePurchaseHistory(purchases: Purchase[], offers: Record<CourseSubject, CourseOffer>, search: string): PurchaseHistoryEntry[] {
  const entries: PurchaseHistoryEntry[] = purchases.map(purchase => ({
    ...purchase,
    subject: purchase.subject,
    title: offers[purchase.subject].title,
    planName: getCoursePlans(purchase.subject).find(plan => plan.id === purchase.planId)?.name,
  }));
  if (parseCatalogStage(search) === 'purchased') {
    for (const id of previewOwnedIds.slice(0, parseCatalogPreviewCount(search))) {
      const course = catalogCourses.find(course => course.id === id);
      if (!course || entries.some(entry => entry.subject === course.subject)) continue;
      const example = courseBillingExamples.find(purchase => purchase.subject === course.subject);
      entries.push({ ...example, exampleId: example?.id, subject: course.subject as CourseSubject, title: `${course.exam} ${course.subjectPhrase}` });
    }
  }
  return entries;
}
