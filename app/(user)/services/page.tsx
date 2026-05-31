import { Suspense } from 'react'
import ServicesContent from './ServicesContent'

export default function ServicesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0B0B0B] pt-28">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="h-10 skeleton w-48 mb-8" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="skeleton h-[340px]" />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <ServicesContent />
    </Suspense>
  )
}
