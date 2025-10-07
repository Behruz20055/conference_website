/**
 * Utility functions for date formatting
 */

/**
 * Safely formats a date string to a localized date string
 * @param dateString - The date string to format
 * @param locale - The locale to use for formatting (default: 'uz-UZ')
 * @param fallback - The fallback text when date is invalid (default: 'Sana ko\'rsatilmagan')
 * @returns Formatted date string or fallback text
 */
export const formatDate = (
  dateString: string | null | undefined, 
  locale: string = 'uz-UZ',
  fallback: string = 'Sana ko\'rsatilmagan'
): string => {
  if (!dateString) return fallback
  
  const date = new Date(dateString)
  if (isNaN(date.getTime())) {
    return 'Sana noto\'g\'ri'
  }
  
  return date.toLocaleDateString(locale)
}

/**
 * Safely formats a date range
 * @param startDate - Start date string
 * @param endDate - End date string
 * @param locale - The locale to use for formatting (default: 'uz-UZ')
 * @returns Formatted date range string
 */
export const formatDateRange = (
  startDate: string | null | undefined,
  endDate: string | null | undefined,
  locale: string = 'uz-UZ'
): string => {
  const formattedStart = formatDate(startDate, locale, '')
  const formattedEnd = formatDate(endDate, locale, '')
  
  if (!formattedStart && !formattedEnd) {
    return 'Sana ko\'rsatilmagan'
  }
  
  if (!formattedStart) return formattedEnd
  if (!formattedEnd) return formattedStart
  
  return `${formattedStart} - ${formattedEnd}`
}