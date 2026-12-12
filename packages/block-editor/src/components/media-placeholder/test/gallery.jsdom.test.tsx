import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { MediaPlaceholder } from '../';

globalThis.wpVitest.mockResizeObserver();

const mediaUpload = vi.hoisted( () =>
	vi.fn< ( props: object ) => null >( () => null )
);

vi.mock( import( '../../media-upload' ), () => ( {
	default: ( props: object ) => mediaUpload( props ),
} ) );
vi.mock( import( '../../media-upload/check' ), () => ( {
	default: ( { children }: { children?: ReactNode } ) => <>{ children }</>,
} ) );
// @ts-expect-error The `useSelect` mock returns no settings.
vi.mock( import( '@wordpress/data' ), async ( importOriginal ) => ( {
	...( await importOriginal() ),
	useSelect: () => ( {} ),
} ) );

const galleryProp = () =>
	( mediaUpload.mock.lastCall as unknown as [ { gallery: boolean } ] )[ 0 ]
		.gallery;

describe( 'MediaPlaceholder gallery frame', () => {
	it( 'opens for multiple images, by default', () => {
		render(
			<MediaPlaceholder
				multiple
				allowedTypes={ [ 'image' ] }
				onSelect={ () => {} }
			/>
		);

		expect( galleryProp() ).toBe( true );
	} );

	it( 'does not open for other media types, by default', () => {
		render(
			<MediaPlaceholder
				multiple
				allowedTypes={ [ 'image', 'video' ] }
				onSelect={ () => {} }
			/>
		);

		expect( galleryProp() ).toBe( false );
	} );

	it( 'follows the gallery prop', () => {
		render(
			<MediaPlaceholder
				multiple
				gallery
				allowedTypes={ [ 'image', 'video' ] }
				onSelect={ () => {} }
			/>
		);
		expect( galleryProp() ).toBe( true );

		render(
			<MediaPlaceholder
				multiple
				gallery={ false }
				allowedTypes={ [ 'image' ] }
				onSelect={ () => {} }
			/>
		);
		expect( galleryProp() ).toBe( false );
	} );
} );
