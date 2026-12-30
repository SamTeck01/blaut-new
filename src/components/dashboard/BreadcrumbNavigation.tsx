import React from 'react';

interface BreadcrumbNavigationProps {
  currentFolder: any;
  breadcrumb: string;
  onNavigateToRoot: () => void;
  onBackClick: () => void;
}

export const BreadcrumbNavigation: React.FC<BreadcrumbNavigationProps> = ({
  currentFolder,
  breadcrumb,
  onNavigateToRoot,
  onBackClick
}) => {
  if (!currentFolder) return null;

  return (
    <section className="mb-6">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <button
          onClick={onNavigateToRoot}
          className="hover:text-foreground transition-colors cursor-pointer"
        >
          Home
        </button>
        {breadcrumb && (
          <>
            <span>/</span>
            <span className="text-foreground font-medium cursor-pointer font-semibold">
              {breadcrumb}
            </span>
          </>
        )}
        <button
          onClick={onBackClick}
          className="ml-4 px-3 py-1 text-xs bg-accent hover:bg-accent/80 rounded-md transition-colors"
        >
          ← Back
        </button>
      </div>
    </section>
  );
};
