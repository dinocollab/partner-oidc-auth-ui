import { QueryParameterNames } from "../config/constants.config";

export class NavigationService {
  public readonly basename: string;
  constructor(basename?: string) {
    this.basename = basename || this.getBasename() || '';
  }
  private getBasename(): string | undefined {
    if (typeof window === 'undefined') {
      return undefined;
    }
    const base = document.querySelector('base');
    const href = base?.getAttribute('href');
    const path = href?.replace(/\/$/, '') ?? '';
    return path;
  }
  public getOrigin(): string {
    return typeof window !== 'undefined' && window.location ? window.location.origin : '';
  }

  public buildUrl(path: string): string {
    const origin = this.getOrigin();
    let base = this.basename || '';
    if (base && !base.startsWith('/')) {
      base = `/${base}`;
    }
    if (base.endsWith('/')) {
      base = base.slice(0, -1);
    }

    let cleanPath = path || '';
    if (cleanPath && !cleanPath.startsWith('/')) {
      cleanPath = `/${cleanPath}`;
    }

    return `${origin}${base}${cleanPath}`;
  }

  public navigateTo(url: string): void {
    if (typeof window !== 'undefined') {
      window.location.replace(url);
    }
  }
  public navigateWithBaseUrl(path: string): void {
    if (typeof window !== 'undefined') {
      window.location.replace(this.buildUrl(path));
    }
  }
  public getReturnUrl(state?: any) {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get(QueryParameterNames.ReturnUrl);
    if (fromQuery && !fromQuery.startsWith(`${this.getOrigin()}/`)) {
      throw new Error('Invalid return url. The return url needs to have the same origin as the current page.');
    }
    return (state && state.returnUrl) || fromQuery || this.buildUrl('/');
  }

  navigateWithReturn = (state: any) => {
    const returnUrl = this.getReturnUrl(state);
    this.navigateTo(returnUrl as string);
  }

}

export const navigationService = new NavigationService()