'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, SlidersHorizontal, ChevronRight, RotateCcw } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { CourseCard } from '@/courses/CourseCard';
import { FaqAccordion } from '@/components/FaqAccordion';
import { LeadForm } from '@/components/LeadForm';
import { ApiService } from '@/services/api';
import { useModals } from '@/context/ModalContext';
import { useDebounce } from '@/hooks/useDebounce';
import { Category, Course } from '@/types/lms';

function CoursesCatalogContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { openEnroll } = useModals();

  const initialCategory = searchParams.get('category') || 'All';
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('All');
  const [sortBy, setSortBy] = useState('sequence');
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const debouncedSearch = useDebounce(searchQuery, 250);

  useEffect(() => {
    ApiService.getCategories()
      .then((res) => setCategories(res.items || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const urlCat = searchParams.get('category') || 'All';
    setSelectedCategory(urlCat);
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = { limit: '50', sort: sortBy };
    if (selectedCategory !== 'All') params.category = selectedCategory;
    if (levelFilter !== 'All') params.level = levelFilter;
    if (debouncedSearch.trim()) params.search = debouncedSearch.trim();

    ApiService.getCourses(params)
      .then((res) => setCourses(res.items || []))
      .catch(() => setCourses([]))
      .finally(() => setLoading(false));
  }, [selectedCategory, levelFilter, sortBy, debouncedSearch]);

  const handleCategoryClick = (catName: string) => {
    setSelectedCategory(catName);
    if (catName === 'All') {
      router.push('/courses');
    } else {
      router.push(`/courses?category=${encodeURIComponent(catName)}`);
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setLevelFilter('All');
    setSortBy('sequence');
    setSelectedCategory('All');
    router.push('/courses');
  };

  const categoryTabs = ['All', ...categories.map((c) => c.name)];

  return (
    <div className="min-h-screen bg-slate-50/50">
      <section className="bg-gradient-to-b from-[#EAF5FF] via-[#EAF5FF]/60 to-transparent pt-10 pb-12 border-b border-[#D8E8F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-xs font-semibold text-[#5B6B82] mb-4">
            <Link href="/" className="hover:text-[#0B3A8C]">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#00A8F0]" />
            <span className="text-[#0B3A8C] font-bold">Courses</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#0A1A33]">
                Explore Our{' '}
                <span className="bg-gradient-to-r from-[#0B3A8C] via-[#1565C0] to-[#00A8F0] bg-clip-text text-transparent">
                  Online Cohorts
                </span>
              </h1>
              <p className="text-sm sm:text-base text-[#5B6B82] max-w-xl mt-2">
                Training Mode: Online &bull; Live Interactive Masterclasses at 6:00 PM IST with LMS recordings and capstone mentorship.
              </p>
            </div>

            <div className="w-full md:w-96 relative">
              <Search className="w-4 h-4 text-[#5B6B82] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by topic, skill, or mentor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-[#D8E8F8] text-sm focus:outline-none focus:ring-2 focus:ring-[#00A8F0]"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="sticky top-16 sm:top-20 z-30 bg-white/95 backdrop-blur-md border-b border-[#E1ECF8] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            {categoryTabs.map((cat) => {
              const isActive = selectedCategory.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryClick(cat)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-[#0B3A8C] to-[#1565C0] text-white shadow-sm'
                      : 'bg-slate-100 text-[#5B6B82] hover:bg-[#EAF5FF] hover:text-[#0B3A8C]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#0A1A33]">
            <span className="text-[#5B6B82]">
              Showing <strong className="text-[#0A1A33]">{courses.length}</strong> courses
            </span>

            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-[#D8E8F8] bg-white cursor-pointer"
            >
              <option value="All">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <div className="flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#1565C0]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-[#D8E8F8] bg-white cursor-pointer"
              >
                <option value="sequence">Official Sequence</option>
                <option value="featured">Featured First</option>
                <option value="price_asc">Fee: Low to High</option>
                <option value="price_desc">Fee: High to Low</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-96 rounded-2xl bg-white border border-[#D8E8F8] animate-pulse" />
              ))}
            </div>
          ) : courses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {courses.map((course) => (
                <CourseCard
                  key={course._id}
                  course={course}
                  onEnroll={(c) => openEnroll(c)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 px-4 bg-white rounded-3xl border border-[#D8E8F8] max-w-lg mx-auto">
              <Search className="w-10 h-10 text-[#00A8F0] mx-auto mb-3" />
              <h3 className="font-heading font-bold text-2xl text-[#0A1A33] mb-2">
                No courses matched your filters
              </h3>
              <p className="text-sm text-[#5B6B82] mb-6">
                Reset filters or try another search term to explore all programs.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#EAF5FF] text-[#0B3A8C] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset Filters</span>
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="py-16 bg-[#EAF5FF]/60 border-y border-[#D8E8F8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6">
            <h2 className="font-heading font-bold text-3xl text-[#0A1A33] mb-3">
              Not Sure Which Cohort Fits Your Goals?
            </h2>
            <p className="text-sm text-[#5B6B82] leading-relaxed">
              Submit your background to receive personalized roadmap advice from our 100% remote admissions team.
            </p>
          </div>
          <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-8 border border-[#D8E8F8] shadow-md">
            <LeadForm variant="light" courses={courses} />
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FaqAccordion />
        </div>
      </section>
    </div>
  );
}

export default function CoursesPage() {
  return (
    <PublicLayout>
      <Suspense fallback={<div className="py-24 text-center text-sm text-[#5B6B82]">Loading catalog...</div>}>
        <CoursesCatalogContent />
      </Suspense>
    </PublicLayout>
  );
}
