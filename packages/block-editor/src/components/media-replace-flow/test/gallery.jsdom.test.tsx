import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SlotFillProvider } from '@wordpress/components';
import MediaReplaceFlow from '../';

globalThis.wpVitest.mockMatchMedia();

const mediaUpload = vi.hoisted( () =>
	vi.fn< ( props: object ) => null >( () => null )
);

vi.mock( import( '../../media-upload' ), () => ( {
	default: ( props: object ) => mediaUpload( props ),
} ) );
vi.mock( import( '../../media-upload/check' ), () => ( {
	default: ( { children }: { children?: ReactNode } ) => <>{ children }</>,
} ) );

async function galleryProp( props: {
	allowedTypes: string[];
	gallery?: boolean;
} ) {
	mediaUpload.mockClear();
	const user = userEvent.setup();
	const { unmount } = render(
		<SlotFillProvider>
			<MediaReplaceFlow
				name="Add"
				multiple
				mediaIds={ [ 1, 2 ] }
				onSelect={ () => {} }
				{ ...props }
			/>
		</SlotFillProvider>
	);

	await user.click( screen.getByRole( 'button', { name: 'Add' } ) );
	const gallery = (
		mediaUpload.mock.lastCall as unknown as [ { gallery: boolean } ]
	 )[ 0 ].gallery;
	unmount();

	return gallery;
}

describe( 'MediaReplaceFlow gallery frame', () => {
	it( 'opens for multiple images, by default, and not for other media types', async () => {
		expect( await galleryProp( { allowedTypes: [ 'image' ] } ) ).toBe(
			true
		);
		expect(
			await galleryProp( { allowedTypes: [ 'image', 'video' ] } )
		).toBe( false );
	} );

	it( 'follows the gallery prop', async () => {
		expect(
			await galleryProp( {
				allowedTypes: [ 'image', 'video' ],
				gallery: true,
			} )
		).toBe( true );
		expect(
			await galleryProp( { allowedTypes: [ 'image' ], gallery: false } )
		).toBe( false );
	} );
} );
