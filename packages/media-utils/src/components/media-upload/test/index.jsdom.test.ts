import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { select, dispatch } from '@wordpress/data';
import MediaUpload from '../index';
import type { MediaFrame, MediaUploadProps } from '../types';
import { invalidateAttachmentResolutions } from '../../../utils/invalidate-attachment-resolutions';

vi.mock( import( '../../../utils/invalidate-attachment-resolutions' ) );

describe( 'MediaUpload', () => {
	const props: MediaUploadProps = {
		onSelect: vi.fn(),
		render: vi.fn(),
	};

	beforeEach( () => {
		vi.clearAllMocks();
	} );

	describe( 'onClose', () => {
		it( 'invalidates the cached attachment resolutions against the default registry', () => {
			const instance = new MediaUpload( { ...props, onClose: vi.fn() } );
			// `onClose` detaches the underlying wp.media frame; stub it so the
			// method can run without the global media library being present.
			instance.frame = { detach: vi.fn() } as unknown as MediaFrame;

			instance.onClose();

			expect( invalidateAttachmentResolutions ).toHaveBeenCalledTimes(
				1
			);
			expect( invalidateAttachmentResolutions ).toHaveBeenCalledWith( {
				select,
				dispatch,
			} );
			// The frame is still detached after invalidating.
			expect( instance.frame.detach ).toHaveBeenCalledTimes( 1 );
		} );

		it( 'invalidates even when no onClose prop is provided', () => {
			const instance = new MediaUpload( props );
			instance.frame = { detach: vi.fn() } as unknown as MediaFrame;

			instance.onClose();

			expect( invalidateAttachmentResolutions ).toHaveBeenCalledTimes(
				1
			);
			expect( invalidateAttachmentResolutions ).toHaveBeenCalledWith( {
				select,
				dispatch,
			} );
		} );

		it( 'calls the onClose prop before detaching the frame', () => {
			const onClose = vi.fn();
			const instance = new MediaUpload( { ...props, onClose } );
			instance.frame = { detach: vi.fn() } as unknown as MediaFrame;

			instance.onClose();

			expect( onClose ).toHaveBeenCalledTimes( 1 );
			expect( instance.frame.detach ).toHaveBeenCalledTimes( 1 );
		} );
	} );
	describe( 'onOpen', () => {
		afterEach( () => {
			delete ( window as unknown as { wp?: unknown } ).wp;
		} );

		// Opens a media frame with these props, and returns the queries made.
		function open( openProps: Partial< MediaUploadProps > ) {
			const query = vi.fn( () => ( {
				models: [],
				more: () => ( { done: vi.fn() } ),
			} ) );
			( window as unknown as { wp: unknown } ).wp = {
				media: { query, attachment: vi.fn() },
			};
			const instance = new MediaUpload( { ...props, ...openProps } );
			instance.frame = {
				content: { get: () => null },
				state: () => ( { get: () => ( { add: vi.fn() } ) } ),
			} as unknown as MediaFrame;

			instance.onOpen();

			return query;
		}

		it( 'loads the chosen media of the types the frame allows', () => {
			const query = open( {
				gallery: true,
				multiple: true,
				allowedTypes: [ 'image', 'video' ],
				value: [ 3, 4 ],
			} );

			expect( query ).toHaveBeenCalledWith(
				expect.objectContaining( {
					post__in: [ 3, 4 ],
					type: [ 'image', 'video' ],
				} )
			);
		} );

		it( 'loads images when the frame does not say which types', () => {
			const query = open( {
				gallery: true,
				multiple: true,
				value: [ 3 ],
			} );

			expect( query ).toHaveBeenCalledWith(
				expect.objectContaining( { post__in: [ 3 ], type: 'image' } )
			);
		} );
	} );
} );
