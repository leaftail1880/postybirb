/**
 * Hides a class from emitted decorator metadata. Use it on the type of any
 * `@Inject(forwardRef(...))` dependency: the metadata would otherwise read the
 * class while a circular import is still initializing and throw at startup.
 */
export type ForwardRef<T> = T;
