import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { MediaPlaceholder } from '../';

globalThis.wpVitest.mockResizeObserver();

const mediaUpload = vi.hoisted( () =>
	vi.fn< ( props: Record< string, unknown > ) => null >( () => null )
);

vi.mock( '../../media-upload', () => ( {
	default: ( props: Record< string, unknown > ) => mediaUpload( props ),
} ) );
vi.mock( '../../media-upload/check', () => ( {
	default: ( { children }: { children: unknown } ) => children,
} ) );
vi.mock( '@wordpress/data', async ( importOriginal ) => ( {
	...( await importOriginal< typeof import( '@wordpress/data' ) >() ),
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
