import { photos } from './photo';

/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */
export const seen = photos([
  [-2134, -3262.5, '5004-002062-05-002-3d0--00-7', { sells: 'hair' }], // -: central brick stair tower, stacked balconies, two gabled dormers, blue awnings
  [-2138.5, -2238, '60j-14--500-0--0-4-3g0--00--'], // -: long low white garage block
  [-2140.1, -2335.8, '60k31453500-0--0-4-3g0--80--'], // -: yellow brick ground floor with glass blocks, scattered small windows above
  [-2165.4, -2134.1, '60j-13--500-0--0-4-3g0--00--'], // -: metal flower relief in a long panel above two garage doors
  [-2290.3, -3565.6, '30c4-208500-0--0-2-3d0--00--', { sells: 'tailor' }], // -: narrow tall building, recessed balconies between stone piers, top floor set back
  [-2599.2, -3428.8, '204-2300350-0--004-3f0--00--'], // -: low cottage with bare vines on the wall, iron fence
  [-2614.3, -3748, '20538012040-055404-3f0--00--'], // -: deep stacked balconies both sides, two curved parapets, narrow recessed centre
  [-2614.8, -3760.2, '20538012040-055404-3f0--00--'], // -: deep stacked balconies both sides, two curved parapets, narrow recessed centre
  [-2617.2, -3771.8, '5062-001521-08-00213f0--00--'], // -: cut corner, black painted ground floor
  [-2767.6, -3746.5, '20011040021-0--004-3f0--00--'], // -: long low building, wide cream garage door at right
  [-2788.2, -3023.8, '20111153021-0--004-3f0--00--'], // -: plain low brick box beside the alley, two tiny windows
  [-2801, -3248.5, '201234--250-084004-3f00-20--'], // -: small gable over the entry, white porch posts, large arched upper window
  [-3156.7, -3622.7, '5024-003021-05-802c1n8--00--'], // -: pale stone ground floor, black iron balconies, red brick balcony towers
  [-3158.1, -3677.4, '5004-008021-05-802i1n8--00--'], // -: pale stone ground floor, stacked balconies between red brick piers
  [-2641.7, -2955.7, '200370100---0--404-1n2--80--'], // 2121 Addison Unit 3: glass block basement windows, pale stone blocks at window corners
  [-2761.3, -1808.4, '20132001300-0--004-380--00--'], // 3014 Leavitt 1: roof garden, corner balconies at right, wooden fence
  [-2846.2, -2834.4, '20029002050-022404-3f12-00--'], // 3517 N Bell: dark slate gables and dormer, pointed porch roof on pale columns
  [-2846.6, -2843.4, '10k18411650-1220-4-3f02-00--'], // 3521 N Bell: scalloped shingles in gable, white columns, round hedges
  [-2846.1, -2852, '20029010021-123404-3f0--80--'], // 3523 N Bell: glass block basement windows, lattice under the porch
  [-2846.3, -2870.5, '20128000021-12340c-3f0--a0--'], // 3529 N Bell: red stairs, white porch pediment with ornament, glass block basement
  [-2846.3, -2879.9, '20037010021-12350c-3f0--00--'], // 3531 N Bell: three-floor bay, stone bands, white porch edge, dark stairs
  [-2891.7, -2888.6, '20717012050-18-404-3f03-00--'], // 3534 N Bell: bungalow with clipped gable, battlements over the bay, iron fence
  [-2845.2, -2888.7, '20228010021-122404-3f0--00--'], // 3535 N Bell: darker brick base, white porch posts, corbelled parapet
  [-2891, -2897.9, '20127000050-080c04-3fg--10--', { hip: [7.8, 9.9, 1] }], // 3536 N Bell: stone surrounds on tall ground windows, small panes, big chimney
  [-2847, -2898.1, '20028000000-123404-3f0-d00--'], // 3537 N Bell: brick corbels at the top, black double door
  [-2892, -2905.4, '20127010070-186404-3f0--00-a'], // 3540 N Bell: yellow pointed-arch brick pattern under parapet, white metal awning
  [-2846.9, -2908.2, '30c28201021-0204-4-3f0--10--', { high: 8.101 }], // 3541 N Bell: slate mansard with round dormers, tall black ground windows with lanterns
  [-2891.1, -2915.6, '20129010021-18341c-3f0--20--'], // 3542 N Bell: pedimented porch with diamond ornament, grey stairs
  [-2848.1, -2915.1, '20425052070-221404-3f0--00--'], // 3543 N Bell: shingled skirt roof over the wide centre bay, small door at left
  [-2884.4, -3002.2, '20025011000-050404-3f0--00--'], // 3602 N Bell: long plain two-storey side front on a corner lawn
  [-2857.8, -3005.5, '20632102000-28-004-3f0--00--', { round: true }], // 3605-3607 N Bell: large new windows with low iron rails
  [-2893.6, -3034.9, '20122000000-18-004-3f0--00--'], // 3614 N Bell: iron fence, stands by an alley
  [-2848.8, -3035.5, '20028010021-12340c-3f0--00--'], // 3615 N Bell: red wooden stairs, white porch edge, beside an alley
  [-2850.3, -3044.6, '20328000021-123404-3f0-f00--'], // 3617 N Bell: small-paned black windows, keystones, dark metal porch roof, wooden door
  [-2895.3, -3045.5, '20125012030-020404-3fh--00--'], // 3618 N Bell: recessed entry wing at left, arched basement window
  [-2895.2, -3052.3, '20129010021-183404-3f0--00--'], // 3620 N Bell: pale stone stairs with solid balustrade
  [-2850.4, -3053.7, '20028010021-123404-3f0-000--'], // 3621 N Bell: red door, brown porch roof, wooden railing and lattice
  [-2895.6, -3062.3, '20029000021-183404-3f0--00--'], // 3624 N Bell: dark porch roof, dark high stairs
  [-2850.3, -3063.8, '20429002000-081404-3fh--20--'], // 3625 N Bell: small wooden hood over the door, high stone stairs
  [-2895.5, -3070.4, '20727000021-183404-3f0-f00--'], // 3626 N Bell: yellow brick front, wooden double door, brick porch piers
  [-2849.6, -3072.2, '20028000021-123404-3f0-f00--'], // 3627 N Bell: green porch roof, wooden door, iron gate at side
  [-2850.9, -3081.2, '20029000021-123404-3f0-f00--'], // 3629 N Bell: wooden door, wooden stair railing, large tree in front
  [-2896.2, -3081, '20128000021-183404-3f0--00--'], // 3630 N Bell: dark metal porch roof, dark stairs
  [-2851.3, -3090.6, '20128000021-122504-3f0--00--'], // 3631 N Bell: black windows, stone bands, thick tree trunks in front
  [-2896.1, -3089, '20137000021-183c04-3f0--00--'], // 3632 N Bell: pale stone base, three-floor bay, small porch roof
  [-2895.7, -3100.3, '20725002030-021404-3fh--20--'], // 3636 N Bell: recessed entry wing at left, stone pediment over door, arched basement window
  [-2850.2, -3100.9, '20025002030-081404-3fh--00--'], // 3637 N Bell: arched stone hood on door, bricked-up stone panel above, arched basement window
  [-2895.8, -3109.5, '20127001221-02-404-3fh--00--'], // 3638 N Bell: entrance set back at the left side
  [-2851.7, -3108.9, '20029000021-123404-3f0-400--'], // 3639 N Bell: green front door, dark metal porch roof, wooden side fence
  [-2851.7, -3118, '20129010021-12240c-3f0--80--'], // 3641 N Bell: white stairs, glass block basement windows, wooden side fence
  [-2896.7, -3116.3, '20928040000-080405-3fg--00--', { high: 8.901 }], // 3642 N Bell: slate grey front, ground floor porch in pale stone at left
  [-2895.4, -3125.2, '20126010021-183404-3f0-f00--'], // 3644 N Bell: wide wooden double door, corbelled dark brick under parapet
  [-2852.3, -3125.9, '20022010000-123004-3f0-f00--'], // 3645 N Bell: brick corbels at the top, wooden door
  [-2896.6, -3134.5, '20127010021-183404-3f0--00--'], // 3648 N Bell: white porch edge, low hedges in front
  [-2851, -3135.9, '20129010021-123404-3f0-f00--'], // 3649 N Bell: corbelled red parapet, dark porch roof, wooden door
  [-2896.7, -3144.9, '201220---00-022004-3f0--00--'], // 3650 N Bell
  [-2852.5, -3145.5, '20028010021-123404-3f0--80--'], // 3651 N Bell: green porch roof, white lattice, corbelled parapet, glass block basement
  [-2897.4, -3154.1, '20128310012-182404-3f0--20--'], // 3654 N Bell: pediment over the porch, brick corbels at the top
  [-2851.4, -3154.2, '20225012030-081414-3fh--a0--'], // 3655 N Bell: stone pediment over door, diamond stones in parapet, glass block basement
  [-2902.7, -3162.2, '20125011000-050404-3f0--00--'], // 3656 N Bell: long two-storey side front, three chimneys, darker base
  [-2902.7, -3191.4, '20125012021-050404-3f0--00--'], // 3700 N Bell: long two-storey front on a corner, narrow stained windows, chimneys
  [-2847.6, -3193.8, '20125011000-050404-3f0--00--'], // 3701 N Bell: long two-storey side front, three chimneys
  [-2898.2, -3199.9, '20027010021-183404-3f0--40--'], // 3702 N Bell: iron balcony on the porch roof, stone urns at the stairs
  [-2852.2, -3201.8, '20227000021-12340c-3f0--00--'], // 3703 N Bell: white inside shutters, dark ornate doors, blossoming bush
  [-2897.5, -3210.6, '20127010021-183404-3f0--80--'], // 3706 N Bell: white wooden stair rails and lattice, glass block basement windows
  [-2853.6, -3211, '20027000021-123404-3f0--00--'], // 3707 N Bell: white inside shutters, black metal porch roof
  [-2853.8, -3219.9, '20027000021-123404-3f0--00--'], // 3709 N Bell: black metal porch roof, iron rails, inside shutters
  [-2899.4, -3219.7, '20128010021-153404-3f0--00--'], // 3710 N Bell: white wooden stair rails, white porch edge
  [-2853.9, -3229, '20027000021-123404-3f0--00--'], // 3711 N Bell: white porch edge, pale stone stairs, seats on porch
  [-2897.4, -3228.4, '20128310021-153404-3f0--40--'], // 3712 N Bell: brick-railed balcony over the porch, wooden stairs
  [-2897.9, -3237.4, '20127010021-153404-3f0--00--'], // 3714 N Bell: flat porch roof on brick piers, pale stairs, dark rails
  [-2854, -3238.2, '20028000021-123404-3f0--00--'], // 3715 N Bell: black metal porch roof, iron gate and rails, grey stairs
  [-2898, -3246.4, '20127000021-153404-3f0--80--'], // 3718 N Bell: low hipped porch roof on brick piers, glass block basement
  [-2853.1, -3247.7, '20126010021-123004-3f0--20--'], // 3719 N Bell: red porch pediment, wooden stairs and lattice, blossom tree
  [-2899.5, -3255.8, '20126010021-18340c-3f0--00--'], // 3720 N Bell: reddish wooden stairs, large tree before the bay
  [-2852.7, -3257.6, '20025012030-081404-3fh--00--'], // 3723 N Bell: arched brick relief in parapet, battlements on entry wing, arched basement window
  [-2898.4, -3264.7, '20022010021-18300c-3f0--20--'], // 3724 N Bell: white pediment on the brick porch, large tree before the bay
  [-2854.7, -3264.4, '20128010021-12340c-3f0--00--'], // 3725 N Bell: red stair rails, corbelled parapet, stone stairs
  [-2855.1, -3275.2, '10n27410650-1224-4-3f02-20--', { gable: [7.4, 11.1, 2] }], // 3727 N Bell: steep gable with side dormers, white porch with pediment and lattice
  [-2898.4, -3283.8, '20124010550-082404-3f20-00--'], // 3730 N Bell: arched white porch roof, pale stairs with solid sides
  [-2855, -3283.9, '20028000021-123404-3f0--40--'], // 3731 N Bell: balcony with metal rail on the porch, door above, pale stairs
  [-2898.6, -3291.3, '20128010021-182404-3f0--00--'], // 3732 N Bell
  [-2855.6, -3293.2, '10n27410650-0224-c-3f22-20--'], // 3733 N Bell: shingled gable, white porch with small pediment, white stairs
  [-2900.3, -3301.5, '20128010021-18340c-3f0--20--'], // 3736 N Bell: pale pediment on the porch, light grey stairs
  [-2855.8, -3302.6, '10y27340650-1224-c-3f02-00--'], // 3737 N Bell: dark brown trim, shingled skirt roof, brick base, stone stairs
  [-2856, -3311.8, '10v27410650-1224-4-3f02f00--'], // 3739 N Bell: green shingles in gable, wide wooden door, white stairs, brick base
  [-2896.9, -3310.6, '10z16412650-0201-4-3f03-00--', { gable: [4.8, 9.5, 1] }], // 3740 N Bell: dark red below, white band above, red boards in gable, side stairs
  [-2897.2, -3320.1, '10p17211650-0800-4-3f02000--'], // 3742 N Bell: brown shingled gable, red front door, low skirt roof with brackets
  [-2855.6, -3320.6, '20128000021-123404-3f0--20--'], // 3743 N Bell: black porch pediment with garland ornament, small-paned windows
  [-2857.5, -3332.1, '10k17410650-1224-4-3f02-20--'], // 3745 N Bell: gabled porch, white railing and stairs, lattice under porch
  [-2900.2, -3330.3, '20122012030-0--004-3f0--00--'], // 3746 N Bell: battlements on the parapet, large spruce in front
  [-2901.1, -3338.3, '20q29001050-022404-3f10-00--'], // 3748 N Bell: pale stone round lower windows, slender stone porch posts, shingled porch roof
  [-2856.1, -3340.8, '200124--250-024004-3f03-20--', { gable: [4.8, 9.1, 2] }], // 3749 N Bell: two arched and two round windows in gable, brick porch with pediment
  [-2856.4, -3348.3, '10o26410650-1224-4-3f01-00--'], // 3751 N Bell: lilac porch posts, railing and stairs
  [-2901.5, -3356.3, '30d27000030-1820-4-3f0--40--'], // 3754 N Bell: balcony with iron rail on the porch roof
  [-2857.2, -3355.7, '20016415050-053414-3f0--81--', { hip: [4.4, 7.1, 1] }], // 3755 N Bell: green roof with low dormer, diamond panes, glass block basement window
  [-2905.3, -3364.9, '20121301300-050004-3f0--00--'], // 3756 N Bell: long plain two-storey front, three chimneys
  [-2853.8, -3366.2, '2032a001050-082c04-3f0--01--', { hip: [8.2, 10.6, 1] }], // 3757 N Bell: two slate dormers, pale stone porch posts, stone base
  [-2906.9, -3393.9, '20035012070-050404-3f0--10--', { round: true }], // 3800 N Bell: apartment house, arched entry, open porches over it, banded brick base
  [-2856.5, -3404.5, '10j22410650-1240-4-3f42f00--'], // 3803 N Bell: dark metal porch roof across the front, wooden door, white railing
  [-2901.3, -3402.7, '20725002040-081404-3fh--00--'], // 3804 N Bell: curved parapet with small piers, arched basement window, recessed entry wing
  [-2900.4, -3411.8, '20127005030-08-405-3fh--00--', { high: 8.801 }], // 3806 N Bell: wide dark windows, small pink blossom tree beside it
  [-2901.3, -3421.2, '10k28400650-1840-4-3f40000--'], // 3810 N Bell: cream porch railing and lattice, red door, shingles in gable
  [-2857.4, -3422.9, '10v28410650-1250-4-3f01-00--'], // 3811 N Bell: balcony with white railing over porch, brown wooden stairs, white chimney
  [-2858.1, -3432, '10j18412650-0840-4-3f02-00--'], // 3813 N Bell: full white porch with small gable, picket fence at side
  [-2858.8, -3440.8, '10l27210550-1234-4-3f02-20--'], // 3817 N Bell: ochre stucco, small metal porch roof, stone stairs
  [-2902.1, -3449.5, '10t1c410650-1814-4-3f0--01--', { hip: [5.7, 8.7, 2] }], // 3818 N Bell: high wooden stairs, dormer on roof, garden flat windows
  [-2858.8, -3450.5, '10j18415650-0240-4-3f01d00--'], // 3819 N Bell: black door, grey shutters
  [-2903.6, -3459.5, '20125012030-021414-3fh--20--'], // 3822 N Bell: white pediment over the door, recessed entry wing, diamond stone in parapet
  [-2857.8, -3458.9, '11229411650-0244-4-3f11300--'], // 3823 N Bell: two staggered gables, natural cedar shingles, white railing, yellow door
  [-2902.9, -3467.5, '10k27410650-1840-4-3f4--01--', { hip: [7, 10.6, 2] }], // 3824 N Bell: big dormer with clipped gable, white columns, flower boxes
  [-2857.6, -3467.1, '200260000120123404-3f0--00--'], // 3825 N Bell: dark heavy cornice, rough stone sills, shady porch
  [-2857.5, -3475.8, '20325000150-080004-3f00210--', { gable: [7, 9.8, 3] }], // 3827 N Bell: arched upper windows, orange wooden door in arched recess, hedges
  [-2902.5, -3475.7, '20129000062-020405-3f0--10--', { high: 9.901 }], // 3828 N Bell: arched stone doorway, small dormers, iron balconets on tall windows
  [-2900.1, -3486.1, '20129001021-082404-3f0--20--'], // 3830 N Bell: slate gabled porch on pale columns, broad stone window frames
  [-2857.9, -3487.6, '20425032030-081404-3fh--00--'], // 3831 N Bell: arched stone hood over door, arched basement window, stone urn
  [-2903.3, -3495.1, '10v29210650-1824-4-3f02-00--', { gable: [7.4, 10.9, 2] }], // 3832 N Bell: brown skirt roof between floors, cream railing, wooden stairs
  [-2858.1, -3495.9, '20128010012-123c04-3f0--20--'], // 3835 N Bell: ochre cornice, pale stone ground bay, red stairs, white pediment
  [-2858.7, -3505.1, '10m28410650-1220-4-3f03-20--'], // 3837 N Bell: cream shingled gable, red skirt roof, blue edges, ornate porch pediment
  [-2903.7, -3513.4, '10j27410650-1820-4-3f03-20--'], // 3840 N Bell: steep shingled gable, porch pediment with small ornament
  [-2860.3, -3514.2, '10o28410650-1540-4-3f41-00--'], // 3841 N Bell: full porch with grey roof, white railing, lattice below
  [-2903.4, -3521.3, '20128300021-18300c-3f0-f00--'], // 3842 N Bell: rounded bay corner, dark porch, wide dark stairs, wooden doors
  [-2860.7, -3523, '10k28410650-122d-c-3f02-20--', { gable: [7.4, 11.1, 1] }], // 3843 N Bell: brown shingle band, grey stone ground bay, white gabled porch
  [-2858.6, -3532.2, '20028000030-120404-3f0--10--'], // 3845 N Bell: brick-walled balcony over deep porch, broad stone stairs, large tree
  [-2902.3, -3540.5, '10u27410650-0840-4-3f20-00--'], // 3848 N Bell: dark blue gable, white railing, white tapered posts on full porch
  [-2859.2, -3541.8, '60j28500550-0214-4-3f01-20--'], // 3849 N Bell: small gabled dormer, black metal hood, dark brick base, white stairs
  [-2861.4, -3550.6, '10k28410650-1225-c-3f02-00--'], // 3851 N Bell: green skirt band, green gable tip, green porch posts and stairs
  [-2908.6, -3557.4, '20028000021-080404-3f0--10--'], // 3852-3854 N Bell: tall black windows joined by dark panels, brick and iron fence
  [-2859.7, -3559.6, '20029000530-123504-3f0--20--'], // 3855 N Bell: dark pediment with ornament over the porch, tan parapet band
  [-2907, -3568.4, '20128000021-020404-3f0--10--'], // 3858 N Bell: arched french windows below, stone lintel over door, brick and iron fence
  [-2914.5, -3596.4, '20127010000-0--404-3f2--80--', { round: true }], // 3900 N Bell: plain front with few windows, glass block basement, chimneys
  [-2905.7, -3610, '20027010050-182404-3f0--01--', { hip: [7.4, 11.1, 2] }], // 3904 N Bell: white gabled dormer with balcony, ochre porch edge, conifers beside stairs
  [-2906.2, -3629.1, '10q25410650-1820-4-3f01-00--'], // 3910 N Bell: steep shingled gable, white window frames, stone stairs
  [-2907, -3637.3, '20127010012-182404-3fg-700--'], // 3912 N Bell: blue door, white porch columns
  [-2907.9, -3647.5, '20028010012-183404-3f0--20--'], // 3916 N Bell: small curved top over the bay, white pediment, wide stone stairs
  [-2907.9, -3665.9, '20929002050-084404-3f1--00--', { hip: [7.8, 9.4, 2] }], // 3922 N Bell: full porch on tapered pale posts, open stairs, stone corner blocks
  [-2907.1, -3684.3, '10m28330650-1834-c-3f02-20--', { gable: [7.4, 10.9, 1] }], // 3928 N Bell: dark brown trim, gabled porch on red brick piers
  [-2907.5, -3693.6, '20929001050-020c04-3f00-10--'], // 3932 N Bell: pale stone base, grey brick, iron fence
  [-2908.1, -3703.6, '10y27410650-1820-4-3f02-00--'], // 3934 N Bell: brown siding, white frames, wide wooden stairs, small brick base
  [-2909.3, -3712.9, '60j28502550-0214-4-3f10-00--'], // 3938 N Bell: white gable with black edges, dark brick base, large tree in front
  [-2910.1, -3722.2, '20016412050-080404-3f01-10--', { gable: [4.4, 7.9, 2] }], // 3942 N Bell: bungalow with planters on the bay roof, blossom tree in front
  [-2900.2, -3272.7, '20925000050-081404-3f0--00--', { hip: [7, 10.8, 180] }], // 3726 N Bell Ave: dark hipped roof, tall black windows, iron stair rails
  [-2854.7, -3413.1, '20028010021-122414-3f0--00--'], // 3807 N Bell Ave: diamond panes in the windows, white porch columns, stone stairs
  [-2903.8, -3430.8, '20128001021-080c04-3f0--10--'], // 3812 N Bell Ave: parapet with three long openings, broad stone window frames, stone base
  [-2906.3, -3530.9, '20028010021-183404-3f0--20--'], // 3844 N Bell Ave: white gabled porch roof on brick piers, stone stairs
  [-2910.2, -3619.1, '20927002050-081404-3f1--00--', { hip: [7.4, 9.1, 180] }], // 3908 N Bell Ave: pale grey brick, dark hipped roof, wide black window groups
  [-2908.1, -3674.9, '20a2a002050-020404-3f1--10--'], // 3926 N Bell Ave 1: steep dark hipped roof, tan stone window frames, small front terrace
  [-3053.1, -3143.3, '20122010-00-0--004-3f2--00--'], // 3651 N Claremont: ivy over much of the front
  [-3097.7, -3149.3, '20522302-30-18-004-3fh--00--'], // 3654 N Claremont
  [-3053.5, -3152.4, '20b29400500-052404-3f2--00--'], // 3655 N Claremont: wide porch with white columns, dark roof
  [-3098.8, -3161.2, '20521112530-020014-3fh--00--'], // 3656 N Claremont: corner house with castle-like parapet and shield in the middle
  [-3099.7, -3206.3, '20122410-00-0--004-3f2--00--'], // 3706 N Claremont
  [-3055.1, -3391.3, '20727002070-020404-3fh--10--'], // 3801 N Claremont: corner house, iron balcony over the entrance at the left
  [-3058.4, -3402, '20427012021-0--c04-3f0--00--'], // 3803 N Claremont: pale stone base, third floor set back
  [-3103.8, -3399.9, '20127410540-082004-3f2--00--'], // 3804 N Claremont: rounded grey canopy over the porch, stair with walls
  [-3102.8, -3409.1, '20122000000-182004-3f0--00--'], // 3806 N Claremont: wide shallow porch roof
  [-2835.9, -1881.7, '207163---50-022004-1o01-00--'], // 3039 N Clybourn: porch roof on lacy iron posts, big evergreen before the front
  [-2844.7, -1897, '20a32005500-020004-1o0--10--'], // 3045 N Clybourn: glazed black brick, pale balconies at the right
  [-2908.3, -1941.7, '20041015030-050014-380--00--', { round: true }], // 3075 N Clybourn: stone gable with shield over the middle, stone door surround
  [-2996.9, -1977.7, '504--405500-05-002-380--00--', { round: true }], // 3100 N Clybourn: low plain box with two big windows framed in white
  [-2968.1, -1999.8, '10z--5--500-0--0-25380--00--'], // 3101 N Clybourn: tiny red corner cafe with a terrace and wooden railing
  [-2358.2, -1523, '20432008021-0--004-1v0--00--'], // 2848 N Damen: small iron balcony at the middle window
  [-2363.1, -1705.3, '20132012021-0--004-1v0--00--'], // 2940 N Damen: round arched window groups on first and third floor, iron fence
  [-2319.9, -1744.1, '10j22412650-02-0-4-3800-00--'], // 2955 N Damen: flat glazed porch front before the gable, blue stair rail
  [-2312.6, -1755.1, '40641011040-050004-380--00--', { round: true }], // 2959 N Damen: corner building, stone portal, round stone medallions
  [-2317.7, -1784.1, '20032702550-020004-38h--10--'], // 3001 N Damen: corner house, recessed openings at the left side
  [-2374, -2058.3, '20022412600-0--004-1v0--00--'], // 3124 N Damen: glazed porch front, four windows wide, white wooden eave
  [-2371, -2107.7, '10p23410650-1820-4-1v41-00--'], // 3140 N Damen
  [-2341.6, -2862.8, '20022000021-0--004-3f2--00--'], // 3525 N Damen: roof terrace with metal pergola, chimney, evergreens behind iron fence
  [-2385.8, -2871.9, '10y19415650-0820-4-3f02-20--', { gable: [5.1, 8.7, 1] }], // 3526 N Damen: pediment over the porch
  [-2386.6, -2879.3, '10p1a215650-0824-4-3f02-00--', { gable: [5.1, 8.4, 1] }], // 3528 N Damen: white stair rails, blossoming magnolia, dormer on the side
  [-2388.3, -2887.2, '10m2a410650-1824-4-3f02-20--'], // 3530 N Damen: yellow porch pediment with dark scrollwork, white shingles in the gable
  [-2387.2, -2895.5, '10s18415650-0840-4-3f02-00--'], // 3532 N Damen: small half round window in the gable, white railings
  [-2343.2, -2895.4, '200254125120020405-3f1--80--', { high: 8.001 }], // 3535 N Damen: corner house, black cornice over white moulding, glass block basement window
  [-2344.6, -2902.1, '30e29010021-1224-4-3f0--00--'], // 3537 N Damen: pointed stone finial on the bay, white porch with wooden stairs
  [-2387.3, -2910.1, '10n18415650-0824-4-3f01-00--', { gable: [4.8, 8.3, 1] }], // 3538 N Damen: magnolia before the front, white stair rails
  [-2344.6, -2910, '20025012330-020404-3fh-400--'], // 3539 N Damen: dark green door, tall narrow stair window
  [-2383.2, -3012.6, '5003-010012-18-002-3f4--00a-'], // 3604 N Damen: bay hangs over a white shop front
  [-2343.3, -3011.2, '502--702500-08-002-3f0--00--'], // 3605 N Damen: low plain shop with one large window
  [-2347.9, -3018.1, '20348008021-020404-3f0--10--'], // 3607 N Damen: narrow and tall, iron balconies in the middle
  [-2347, -3027, '507--101500-0--002-3f0--00--'], // 3609 N Damen: green doors on both sides of a wide shop window
  [-2347.2, -3035, '200280200121182404-3fg--00--'], // 3611 N Damen: dark green cornice, white porch posts
  [-2397.5, -3042.3, '20q35105521-080404-3f0--10--'], // 3614 N Damen: open loggias over the full width, glass rail on top
  [-2346.8, -3042.4, '20227010000-122504-3f0--40--'], // 3615 N Damen: brown wooden balcony on the porch, broad pale bands
  [-2392.9, -3050.4, '20137000021-080004-3f0--10--'], // 3616 N Damen: tall window on the first floor framed in stone, iron balconies
  [-2346.9, -3048.9, '20229030012-120c04-3f0--90--'], // 3617 N Damen: iron balcony over the door, glass blocks, stone base
  [-2337.8, -3057.4, '20039018050-080104-3f0--10--'], // 3619 N Damen: triangular window under the gable, pale bands
  [-2391.3, -3058.4, '20a39008000-080004-3f0--10--'], // 3620 N Damen: wide pale stone frames round black windows, iron balconies
  [-2392.6, -3066, '20139008021-080804-3f0--10--'], // 3622 N Damen: pale stone base and window frames, iron balconies
  [-2340.2, -3074, '20725012012-051404-3f0--00--', { round: true }], // 3623-3625 N Damen: dark red brick base, green portal, small stair window in the middle
  [-2391.2, -3072.8, '204-1302330-280004-3fh--00--'], // 3624 N Damen: wide arched opening at ground level in the bay
  [-2389.9, -3081.7, '20037008050-080404-3f00-10--'], // 3626 N Damen: half round window in the gable, iron balconies
  [-2392.9, -3104.2, '10j28410650-1854-4-3f02000--'], // 3634 N Damen: red door, open porch on the second floor with curved brackets
  [-2390.7, -3111.8, '2013c008030-080104-3f0--10--'], // 3636 N Damen: pale brick and stone bands, stone stair
  [-2392, -3119.6, '2013a018070-020c04-3f0-a10--'], // 3640 N Damen: white french doors with iron balconies, stone base
  [-2348.2, -3125.5, '10y27410650-0244-4-3f21-00--'], // 3641 N Damen: white round porch columns, red wooden stairs
  [-2394, -3127.1, '10n22410650-0820-4-3f21a00--'], // 3642 N Damen: white arched door panels, porch at the right edge
  [-2396.2, -3136, '20138108000-020c04-3f0--10--'], // 3644 N Damen: recessed balconies, stone base
  [-2347.1, -3134.2, '20q38108521-085404-3f0--00--'], // 3645 N Damen: deep loggias, black brick lower floor, top floor set back
  [-2393.9, -3142.5, '10k1c410650-0814-4-3f22700--', { gable: [5.5, 9, 2] }], // 3646 N Damen: dark blue door, open white stair, brick garden floor
  [-2347.9, -3144.7, '30i35202550-0804-4-3f10-00--', { gable: [10.4, 12.4, 1] }], // 3647 N Damen: low black gable roof, narrow windows at the right
  [-2395.3, -3150.6, '20a37115000-020c04-3f0--10--'], // 3650 N Damen: recessed balconies, pale stone base
  [-2394.8, -3157.5, '20439008021-080004-3f0--10--'], // 3652 N Damen: tall black window grid on the first floor, stone stair
  [-2391.3, -3165.1, '10j29410650-1814-4-3f02a20--'], // 3654 N Damen: small metal roof over a white door, brown stairs
  [-2341, -3170.4, '40241011530-050014-3f0--10--', { round: true }], // 3657-3659 N Damen: stone shields in the stepped parapet, arched entrance, hedge
  [-2348, -3200.7, '5023-010000-12-002-3f4--00d-', { round: true }], // 3701 N Damen: corner house, bay over a black shop front
  [-2396.1, -3207.4, '20438010021-183504-3f0--00--'], // 3702 N Damen: yellow stair rails, broad pale bands
  [-2345.6, -3211.9, '20425015521-0-0404-3f0--00--'], // 3705 N Damen: large white window grids in the middle, low side wings
  [-2402.3, -3215.3, '20q37005521-085404-3f0--00--'], // 3706 N Damen: deep loggias over two floors, top floor set back
  [-2351.4, -3219.8, '20129010012-183404-3f0--20--'], // 3707 N Damen: white porch pediment with round finial, dark red wooden stairs
  [-2395.4, -3222.5, '20428002050-283404-3fh--20--'], // 3708 N Damen: pointed gable over the bay, green porch roof, stone urns
  [-2350.3, -3226.6, '20425012530-020414-3fh--00--'], // 3709 N Damen: small stone diamond between the floors, low entrance wing
  [-2396.1, -3231.6, '20129110012-183404-3f0--20--'], // 3710 N Damen: pale porch pediment with dark scrollwork, beside an alley
  [-2349.5, -3234.9, '20028010040-123404-3fg--20--'], // 3711 N Damen: white porch pediment, stone ornament in the parapet
  [-2349.6, -3242.4, '20028411012--23404-3f0--00--'], // 3715 N Damen: large blue spruce before the front
  [-2350.1, -3249.8, '20039718521-085404-3f0--00--'], // 3717 N Damen: loggias on three floors with iron rails
  [-2350.2, -3257.7, '2002a000012-123404-3f0--20--'], // 3719 N Damen: black pointed porch roof with round finial, grey wooden stairs
  [-2354.2, -3264.3, '30c25210021-1214-4-3fg--a0--'], // 3721 N Damen: balustrade in the parapet, broken pediment on the bay, glass blocks
  [-2359.3, -3305.6, '20025010000-150504-3f0--00--'], // 3735 N Damen: rounded corner, thin pale bands, small stone tablet over the door
  [-2349.4, -3323.9, '20436008021-050d04-3f0--00--'], // 3741 N Damen: symmetrical, iron balconies, stone base and bands
  [-2350.3, -3335.6, '20039008530-085505-3f0--00--', { high: 13.901 }], // 3745 N Damen: deep loggias with stone bands, top floor set back
  [-2348.5, -3342.8, '2043a008530-080404-3f0--10--'], // 3747 N Damen: loggia on the second floor, two large black windows below
  [-2394.2, -3343.6, '20136008521-085404-3f0--00--'], // 3748 N Damen: half of a double building with banded loggias on brick piers
  [-2351.3, -3350.7, '10k26410650-1224-4-3f01-00--'], // 3751 N Damen: green porch roof with iron balcony above, shingles in the gable
  [-2398.5, -3360, '20537118521-085404-3f0--00--'], // 3752 N Damen: loggias on two floors, top floor set back
  [-2351.2, -3358.3, '10n27410650-1224-4-3f01-80--', { gable: [7.4, 10.8, 2] }], // 3753 N Damen: white porch rails, glass block basement windows
  [-2351.5, -3366, '10n27410650-1224-4-3f01-00--', { gable: [9.3, 13, 2] }], // 3755 N Damen: white porch rail, lattice under the porch
  [-2394.9, -3368.2, '20532002000-0-5004-3f0--00--'], // 3756 N Damen: deep balconies across the front, top floor set back
  [-2395.3, -3374.2, '5003-000012035-002p3f4--00--'], // 3758 N Damen: heavy black cornice with finials, round corner turret, stepped stone door arches
  [-2392.6, -3408.7, '40135011040-051414-3f0--00--', { round: true }], // 3800-3804 N Damen: curved gable with diamonds, stone door hood
  [-2399, -3422.3, '2043a018000-020c04-3f0--10--'], // 3806 N Damen: stone base, small stone squares under the parapet
  [-2400.3, -3431.4, '20127110070-183c04-3f0--40--'], // 3810 N Damen: wooden balcony on the porch roof, stone base
  [-2400, -3440.7, '20128000012-183c04-3f0--00--'], // 3812 N Damen: green awning at the upper right window, stone base
  [-2352.7, -3443.9, '20132008121-020004-3f0--10--'], // 3815 N Damen: arched black windows, two storey window grid below
  [-2399.1, -3449.7, '10n2a410650-1824-4-3f01-00--'], // 3816 N Damen: white stair rails, small open balcony on the second floor
  [-2353.1, -3455.1, '10p26410650-1240-4-3f4--01--', { hip: [6.9, 11.3, 1] }], // 3817 N Damen: dormer in the middle, round white columns, white picket fence
  [-2353.5, -3465.9, '2002d710512-122404-3f0--00--'], // 3821 N Damen: pink metal awnings on the windows, long grey stairs
  [-2401.7, -3467.3, '20137008021-080504-3f0--10--'], // 3822 N Damen: arched window group on the top floor, pale bands
  [-2399.5, -3477.5, '10p27410650-1854-4-3f02-00--'], // 3824 N Damen: open porch on the second floor with brown railing
  [-2350.5, -3475.2, '20026010012-082004-3f2--00--'], // 3825 N Damen: corner house, red cornice, white porch columns
  [-2400.5, -3486.5, '20139000012-183404-3f0--00--'], // 3828 N Damen: stone outlined panels between the floors
  [-2400.9, -3504.7, '20127010012-183504-3f0--00--'], // 3832-3834 N Damen: broad pale band under the cornice, white porch roof
  [-2401.6, -3512.4, '20537010012-182c04-3f8--00--'], // 3836 N Damen: grey stone ground floor
  [-2353.5, -3514.5, '20132018050-0--004-3f00-00--'], // 3837 N Damen: triangular window in the gable, iron balcony rails
  [-2353.7, -3523.5, '20039012040-080405-3fh--10--', { high: 12.401 }], // 3839 N Damen: small balconies with arched doors at the right
  [-2401.3, -3521.7, '20138010012-183c04-3f0--00--'], // 3840 N Damen: small hipped porch roof, stone base
  [-2401.7, -3531.7, '20137008521-025504-3f0--00--'], // 3842 N Damen: deep loggias with stone bands
  [-2354.1, -3532.6, '10w26111650-0260-4-3f13200-4'], // 3843 N Damen: green awning over an orange wooden door, purple roof edge
  [-2401.8, -3539.1, '20437008521-085404-3f0--00--'], // 3844 N Damen: deep loggias on brick piers, top floor set back
  [-2397.9, -3551.2, '20135010012-180404-3f0--00--'], // 3848 N Damen: left half of wide building, arched stair window, carved stone portal
  [-2398.1, -3556.6, '20135010012-120404-3f0--00--'], // 3850 N Damen: right half of wide building, carved stone portal
  [-2356.2, -3560.9, '20629010012-122404-3f0--20--'], // 3853 N Damen: white porch with pediment and columns, stone blocks round windows
  [-2408.4, -3576.7, '407310010120020004-3f0--00--', { round: true }], // 3854 N Damen: far projecting dark cornice, red brick base
  [-2347.8, -3568.5, '20038008500-025404-3f0--00--'], // 3855 N Damen: loggias on brick piers, top floor set back
  [-2408.7, -3610.3, '40445000050-050404-3f0--00--', { round: true }], // 3900 N Damen: temple front with pediment, stone pilasters and urns on the roof
  [-2409.9, -3653.1, '4054-301530-05-002-3f0--00--'], // 3912-3916 N Damen: corner balconies on both ends
  [-2397.8, -3686.1, '60r--4--500-05-0-2b3f0--00--'], // 3926 N Damen: glass pavilion under a wide white flat fascia
  [-2391.6, -2924.9, '10q26412650-0244-4-3f00-00--'], // 3542 N Damen Ave: dark porch roof across the front, white railing, chimney at right
  [-2401.7, -3458.9, '10q27410650-0840-4-3f2--01--', { hip: [7, 12.2, 1] }], // 3818 N Damen Ave 2: dormer on the roof, white wooden porch rail
  [-2351.9, -3551.8, '20444508500-025004-3f0--00--'], // 3851 N Damen Ave 3: full width glass balconies, black panels and slim windows in stair tower
  [-2659, -3149.8, '20136011570-022404-3f1--00--', { round: true }], // 3647 N Hamilton: raised posts on the parapet
  [-2692.9, -3164.6, '10r22412650-0--0-4-3f0--00--'], // 3656 N Hamilton: corner house, wide dormer, white corner boards, garage wing at the right
  [-2695.8, -3407.8, '20732110530-0--004-3f2--00--', { round: true }], // 3802-3804 N Hamilton: castle-like parapet, tall hedge, narrow windows in the middle
  [-2703.4, -3438.8, '10o28400650-3240-4-3f40-00--'], // 3814 N Hamilton: round turret with pointed roof at the right, beside an alley
  [-2653.3, -3439.5, '30d28000521-1224-4-3f0--00--'], // 3815 N Hamilton: stone balustrade balcony over the columned porch, small crest on parapet
  [-2703.4, -3448.1, '20128000012-183404-3f0--20--'], // 3816 N Hamilton: porch pediment with dark scrollwork and round finial
  [-2654.1, -3449.7, '10p28415650-0240-4-3f11-00--', { gable: [7, 11.1, 2] }], // 3817 N Hamilton: two nested gables, white boards in the front gable, small porch gable
  [-2704, -3458.9, '201281000120182c04-3f0--00--'], // 3820 N Hamilton: black cornice and porch roof, white columns, stone base
  [-2656.1, -3459.9, '10y22302650-2240-4-3f4--00--'], // 3821 N Hamilton: tapered posts on rough stone piers, stone porch wall
  [-2657, -3466.3, '10q27603650-0840-4-3f00-00--', { gable: [8, 11.7, 2] }], // 3823 N Hamilton: arched porch gable, tapered posts on pale stone piers, bracketed eaves
  [-2704.2, -3467.4, '20128010012-123404-3f0--00--'], // 3824 N Hamilton: white flat porch roof
  [-2704.3, -3476.6, '20128100050-020504-3f00-10--'], // 3826 N Hamilton: second small gable in the middle, thin stone bands
  [-2703.8, -3484.2, '20128010012-183504-3f0--00--'], // 3828 N Hamilton: broad pale band over the second floor
  [-2655.8, -3486.2, '10q-2412650-0540-4-3f0--00--'], // 3831 N Hamilton: long metal roof dormer, brown timber porch posts, french doors, stone chimney
  [-2702.5, -3494.4, '10j26410650-1820-4-3f01-20--'], // 3832 N Hamilton: white porch pediment, low iron fence
  [-2654.2, -3497.5, '20028010012-122404-3f0--00--'], // 3833 N Hamilton: yellow columned porch, small round crest on parapet
  [-2656.6, -3507, '10j25710650-1220-c-3f01a00--'], // 3835 N Hamilton: white double doors, red edge along the gable
  [-2704.7, -3510.8, '20029000012-183004-3f0--20--'], // 3838 N Hamilton: white porch pediment with scrollwork
  [-2655.2, -3515.8, '20029410012-122404-3f0--00--'], // 3839 N Hamilton: iron balcony with door over columned porch, red steps
  [-2704.3, -3520.8, '10p25410650-1820-4-3f02-00--'], // 3840 N Hamilton: white wooden stairs and rails
  [-2660, -3525.5, '10l28410650-2240-4-3f40-00--'], // 3843 N Hamilton: white panelled box bay, turned porch posts, nested gables
  [-2703.7, -3528.5, '10u-8415650-0840-4-3f0--20--', { gable: [6.4, 11.1, 1] }], // 3844 N Hamilton: arched white porch gable over the stairs, tall blue chimney
  [-2658.2, -3535.8, '10j27410650-0540-4-3f2--02--', { hip: [7, 8.6, 2] }], // 3845 N Hamilton: hipped dormer with two windows, grey shutters, white railings
  [-2701.9, -3538.5, '10n19412650-0804-4-3f12-00--'], // 3846 N Hamilton: glazed porch across the front, white wooden stairs
  [-2702.3, -3547.1, '10o25402650-0810-4-3f10-20--'], // 3848 N Hamilton: small pointed gable over the door, black window frames
  [-2658.6, -3543.8, '10o27411650-0540-4-3f00-00--', { gable: [7, 10.5, 2] }], // 3849 N Hamilton: shingles in the gable, lacy iron porch posts, lattice under porch
  [-2706.3, -3553, '10n1a415650-0240-4-3f02-20--', { gable: [5.8, 10.1, 3] }], // 3850 N Hamilton: pointed porch gable with arch, white stairs, shingles in the gable
  [-2657.7, -3553.3, '10n19410650-1540-4-3f03-20--', { gable: [5.1, 8.9, 1] }], // 3851 N Hamilton: tower-like dormer with pointed roof, white stairs
  [-2704.7, -3561.3, '10k18305650-0820-4-3f02-20--', { gable: [5.1, 9.4, 1] }], // 3854 N Hamilton: dark brown gable and porch pediment
  [-2660.2, -3563.2, '10u28412650-0240-4-3f11-00--'], // 3855 N Hamilton: round window in the gable, arched window on the porch
  [-2658.1, -3571.1, '10j-7411650-0540-4-3f0-000--'], // 3857 N Hamilton: red door, dormer on the roof, green stairs
  [-2657, -3603.6, '30d26050070-1224-4-3f0--00--'], // 3901 N Hamilton: raised stepped parapet over the bay, iron fence, clipped evergreens
  [-2705.4, -3602.1, '10j22412650-154014-3f4--01--', { hip: [7, 8.8, 1] }], // 3902 N Hamilton: oval window in the middle, dormer with pointed roof, diamond panes
  [-2706.6, -3613.1, '10q22600650-1820-4-3f02-00--'], // 3904 N Hamilton: pale siding and lace ornament in the gable
  [-2656.3, -3615, '30d29000021-1224-4-3f0--00--'], // 3905 N Hamilton: stone balcony over the columned porch, big tree before
  [-2705.1, -3631.1, '10n19410650-1824-4-3f02-20--'], // 3910 N Hamilton: dark red wooden stairs, porch pediment
  [-2659.9, -3635.1, '10j28401650-0840-4-3f11-00--'], // 3911 N Hamilton: red brick porch piers, metal porch roof, black windows
  [-2707.7, -3640.4, '20022010000-182004-3f0--00--'], // 3912 N Hamilton: dark porch roof on white posts
  [-2657.9, -3644.3, '20228000012-122404-3f0--00--'], // 3915 N Hamilton: dark wooden porch
  [-2705.1, -3650.5, '20025410550-054004-3f2--01--', { hip: [7.1, 11.1, 1] }], // 3916 N Hamilton: white porch with columns and lattice, dormer in the roof
  [-2661.5, -3654.3, '10q29411650-024c-4-3f11-00--', { gable: [7.4, 10.5, 2] }], // 3919 N Hamilton: arched porch gable, nested gables, stone base
  [-2708, -3660.4, '30d28000021-1824-4-3f0--20--'], // 3920 N Hamilton: dark wooden gable over the porch
  [-2658.1, -3662.6, '2002a0500120122404-3f0--00--'], // 3921 N Hamilton: heavy black bracketed cornice, wide flat porch roof, low iron fence
  [-2708.3, -3670, '20036010000-183404-3fg--00--'], // 3922 N Hamilton: white urns by the stairs, brown porch roof
  [-2659.6, -3671.9, '10k28410650-1220-4-3f01-00--'], // 3925 N Hamilton: half-round window in gable, small roof dormer, clipped evergreens
  [-2708.2, -3678.7, '20428010012-182d04-3f0--00--'], // 3926 N Hamilton: dark shingled band at the top, stone base, white rail
  [-2659.8, -3679.6, '10v28410650-1224-4-3fg1-00--'], // 3927 N Hamilton: red roof, small dormer, half-round gable window, wooden steps
  [-2707.3, -3689.8, '10k17301650-1824-4-3f02-20--'], // 3930 N Hamilton: carved pediment over the porch, dark red stairs
  [-2658.8, -3689.8, '30d29000021-1224-4-3f0--00--'], // 3931 N Hamilton: dark porch roof, iron fence, large tree before
  [-2709.3, -3697.3, '20128300012-183404-3f0--00--'], // 3932 N Hamilton: wide flat porch roof
  [-2661.1, -3699.2, '10t29412650-082c-4-3f10-00--'], // 3933 N Hamilton: pale stone base and porch piers, tall side chimney
  [-2708.9, -3706.2, '20128410012-181404-3f0--00--'], // 3934 N Hamilton: white cornice and door hood, white stairs
  [-2661.7, -3710.2, '10k15410650-1540-4-3f0--01--', { hip: [4, 7.9, 1] }], // 3937 N Hamilton: tan roof, tower-like dormer, weathered wooden porch
  [-2709.6, -3715.5, '20738000012-182004-3f0--00--'], // 3938 N Hamilton: porch on white columns, large bushes
  [-2661.4, -3718.1, '10j15400650-1540-4-3f0-001--', { hip: [4, 8.2, 1] }], // 3939 N Hamilton: red door, tower-like dormer with grey pointed roof
  [-2709.3, -3727.3, '2052a010012-12310c-3f0--20--'], // 3942 N Hamilton: red porch pediment and doors, broad pale bands
  [-2660.4, -3727.6, '10n27410650-1200-4-3f02-10--'], // 3943 N Hamilton: shingles in gable, white stairs, balcony recess beside upper bay
  [-2666.2, -3745.2, '20725111030-050404-3f0-d80--'], // 3945-3953 N Hamilton: long yellow flats, arched black door, glass block basement
  [-2705.5, -3503.4, '20b28501550-282404-3f0--00--', { hip: [7.6, 10.5, 178] }], // 3834 N Hamilton Ave: black two-floor window bay on white brick, tall white chimney
  [-2656.7, -3624.7, '20018411250-151404-3f03-00--', { gable: [4.8, 9.5, 1] }], // 3909 N Hamilton Ave: half-round window and shingles in gable, shingled skirt roof, stone terrace
  [-1887.5, -3142.7, '20135010021-180404-3f0--10--'], // 3644 N Hermitage: cream stone door surround, iron fence, big evergreen at right
  [-1886.4, -3158.3, '20135302330-180404-3f0--00--'], // 3650 N Hermitage: curved front corner bay, arched ground-level door and window
  [-1884.3, -3173, '10u2a412650-0244-4-3f10-00--'], // 3654 N Hermitage: flower boxes on porch rail, white stairs, small porch gable
  [-1886.7, -3216.7, '10m27410650-1820-c-3f02-00--'], // 3702 N Hermitage: blue shingles in the peak, blue porch posts, white railing
  [-1888.3, -3232, '10p28410650-1820-4-3f03-00--'], // 3708 N Hermitage: shingles in the gable
  [-1890, -3239.4, '10r28502650-0220-4-3f10-00--'], // 3710 N Hermitage: dark modern house with reddish timber stairs and porch
  [-1889.3, -3261.6, '20027010021-182504-3f0--00--'], // 3718 N Hermitage: white porch roof, iron fence, pale stone bands
  [-1889, -3278.9, '10k19411650-1820-4-3f02-00--'], // 3724 N Hermitage: carved ornament in the gable peak, white stairs
  [-1889.3, -3285.3, '20028002250-084004-3f10-00--'], // 3726 N Hermitage: arched windows with stone keystones, stone porch columns, iron fence
  [-1888.8, -3293.6, '10j1d410650-1804-4-3f01-10--', { gable: [5.9, 9.6, 1] }], // 3728 N Hermitage: turquoise green stairs and balcony rail
  [-1908.6, -3323.4, '10j22410650-0--0-4-3f21-00--'], // 3738 N Hermitage: grey shingles in the gable
  [-1842.2, -3210, '20627011021-020104-3f0--10--'], // 3701 N Hermitage Ave: iron fence, stone band under the slate roof
  [-2529.3, -1998, '10u22411650-0--0-4-3801-00--'], // 3107 N Hoyne: reddish roof, small gable window, trees before
  [-2551.7, -3010.9, '20037710300-0--504-3f2--00--', { round: true }], // 3601-3609 N Hoyne: corner block, raised brick bands
  [-2595.1, -3039.3, '20127300021-182c04-3f0--00--'], // 3614 N Hoyne: pale stone base, white stairs, black porch roof, iron fence
  [-2550, -3042.9, '10j26410650-1224-c-3f02-80--'], // 3615 N Hoyne: recessed upper balcony, glass block basement, side yard fence
  [-2594.5, -3049, '20138010021-182d04-3f0--00--'], // 3618 N Hoyne: stone base, cream bands, flagpole in the lawn
  [-2593.1, -3060.3, '10q27410650-1840-4-3f4--00--'], // 3620 N Hoyne: gabled dormer over the bay, white porch railings
  [-2549.2, -3061.6, '10j18411650-1225-4-3f02-00--', { gable: [4.5, 8.7, 1] }], // 3621 N Hoyne: white stairs, dark porch roof band, bare tree before
  [-2595.1, -3069.3, '10s29410650-1825-4-3f01-00--'], // 3624 N Hoyne: arched window in gable, small porch gable, roof band between floors
  [-2549.7, -3070.1, '10o27410650-1250-4-3f02-00--'], // 3625 N Hoyne: white balcony over the porch, shingles in the gable
  [-2595.4, -3078.7, '10q29410650-1824-4-3f02-00--'], // 3626 N Hoyne: wide white stairs, recessed balcony upstairs, lattice under the porch
  [-2549.4, -3079.1, '10q28410650-1540-4-3f4--02--'], // 3629 N Hoyne: full-width white balcony over porch, hipped dormer
  [-2594.9, -3088.9, '20419410050-054404-3f22-00--'], // 3630 N Hoyne: white boards in gable peak, tapered white porch posts
  [-2550.1, -3089.2, '10j18400550-1224-4-3f03-00--', { gable: [5.9, 10.1, 2] }], // 3631 N Hoyne: small porch gable, black windows and iron rails
  [-2595.8, -3096.6, '10q29411650-082c-4-3f10-00--'], // 3632 N Hoyne: pale stone base, black stair rails
  [-2550.3, -3099.8, '10v19411650-1224-4-3f02-00--'], // 3633 N Hoyne: light green front, round vent in gable, white stairs
  [-2595.9, -3107, '10o28410650-1840-4-3f42-00--'], // 3636 N Hoyne: shingles in the gable, wide white porch
  [-2550.7, -3109.5, '10p18411650-1520-4-3f02a00--'], // 3637 N Hoyne: porch gable, dark red-brown stairs and railings, white double door
  [-2596, -3116.5, '10n28410650-1850-4-3f03-00--', { gable: [7.1, 11.2, 1] }], // 3638 N Hoyne: white two-storey porch with balcony, lattice base
  [-2550.6, -3118, '10n18415250-1224-4-3f01a20--', { gable: [4.9, 9.3, 1] }], // 3639 N Hoyne: white door, pediment over the porch, arched window
  [-2595.6, -3125.1, '20021010050-182004-3f02-00--'], // 3642 N Hoyne: green porch roof, clipped gable, white porch posts
  [-2552, -3127.3, '10m27410650-1220-4-3f03-00--'], // 3643 N Hoyne: tall gable with triple window, recessed upper balcony, hedge
  [-2586.1, -3144.1, '20635111012-026404-3f0--80--'], // 3648 N Hoyne: corner flats, dark brick base, glass block basement
  [-2557.4, -3154.9, '20127310330-0--404-3f2--80--'], // 3657-3659 N Hoyne: large spruce in front, glass blocks
  [-2554.8, -3215.3, '20437012030-18-404-3f0--00--', { round: true }], // 3703-3711 N Hoyne: corner flats, battlement on corner bay
  [-2591.6, -3227.6, '10p-7411650-0540-4-3f0--20--'], // 3710 N Hoyne: big gabled dormer on sweeping roof, white porch
  [-2589.8, -3313.6, '507--410030-12-002-3f4--00--'], // 3744 N Hoyne: corner building, blocked shopfront, turquoise door
  [-2595.4, -3362.2, '10u27412650-22-c-4-3f00-00--'], // 3750 N Hoyne: pale stone base, white strips between the windows, double gable
  [-2556.9, -3415.2, '20737010012-0--504-3f2--00--', { round: true }], // 3801-3809 N Hoyne: corner block, brick bands on the ground floor
  [-2603.5, -3443.6, '20528300021-182004-3f0--00--'], // 3814 N Hoyne: iron fence, stands by an alley
  [-2553.4, -3444.9, '20024042050-122c04-3f00-00--', { gable: [6.9, 9.8, 1] }], // 3815 N Hoyne: craftsman house, timber porch gable, wide bracketed eaves, stone base
  [-2602.6, -3455.7, '10j28410650-1820-4-3f01020--', { gable: [7.9, 12.1, 1] }], // 3818 N Hoyne: red front door, small porch gable, dark stairs
  [-2555.1, -3455.3, '10n28410650-1224-4-3fg1-20--'], // 3819 N Hoyne: small dormer beside gable, porch gable, white picket gate
  [-2603.5, -3465.7, '30d28000021-1824-4-3f0--00--'], // 3822 N Hoyne: black hipped porch roof, roof terrace frame
  [-2553.5, -3468.2, '10j26455550-0540-4-3f01f00--', { gable: [7.1, 11.2, 2] }], // 3823 N Hoyne: modern farmhouse, dark metal porch roof, wooden door
  [-2604, -3478.3, '20725101330-120404-3fh-e00--'], // 3826 N Hoyne: battlement parapet over the wide bay, brown wooden door
  [-2554.3, -3478.2, '10o19411650-1220-4-3f02-00--'], // 3827 N Hoyne: shingled gable, white stairs with red treads
  [-2553.7, -3487.7, '30d28000021-1224-4-3f0--00--'], // 3829 N Hoyne: black porch roof on stone columns, stone stairs
  [-2602.5, -3487.1, '10q27410650-1540-4-3f4--02--', { hip: [7, 9.4, 2] }], // 3830 N Hoyne: very wide white porch, hipped dormer, side wing
  [-2551.7, -3495.6, '10v28412650-0228-4-3f10-00--'], // 3833 N Hoyne: big arched window under gable, roof dormer, stone base
  [-2604, -3508.4, '30d27000021-1840-5-3f4--00--', { high: 10.201 }], // 3834 N Hoyne: small black spire, dark slate parapet, porch columns
  [-2557.7, -3510, '20327002050-080c04-3f9--10--', { hip: [8.1, 10.2, 2] }], // 3837 N Hoyne: tall black windows below, pale stone ground floor, lamps between
  [-2603.7, -3516.5, '30c29500521-182c-4-3f8--00--'], // 3838 N Hoyne: black clad upper floor with pointed roofs, stone ground floor
  [-2554.6, -3518.8, '30d28000062-1224-4-3f0--00--', { high: 9.001 }], // 3841 N Hoyne: slate top storey behind battlement, black porch roof on columns
  [-2601.3, -3526, '10j18410650-0540-4-3f23-00--', { gable: [5.6, 10.7, 2] }], // 3842 N Hoyne: barn-shaped gable, half-round window, balcony over full porch
  [-2553.1, -3529.7, '10o17411650-0240-4-3f12d00--', { gable: [4.8, 10.2, 180] }], // 3843 N Hoyne: black door, conifer before the porch
  [-2600.9, -3535.7, '10t29402650-0844-4-3f10-00--'], // 3844 N Hoyne: open timber porch gable, tapered posts on stone
  [-2557, -3542, '20028005050-050404-3f0--01--', { hip: [7.9, 11, 1] }], // 3847 N Hoyne: steep slate roof with small arched dormer, stone door surround
  [-2601.4, -3544.1, '10v18411650-0540-4-3f02-00--', { gable: [5.7, 10.6, 1] }], // 3848 N Hoyne: steep dormer gable on side roof, arched porch frieze
  [-2557.7, -3550.9, '20618411050-152404-3f02-00--'], // 3851 N Hoyne: white boards in gable peak, lacy iron porch posts
  [-2605.8, -3561.9, '30d39000030-1824-4-3f0--00--'], // 3854 N Hoyne: battlement parapet, columned porch, concrete stairs
  [-2555.4, -3563, '30d29000021-1224-4-3fg--00--'], // 3855 N Hoyne: grey hipped porch roof, iron stair rails
  [-2549.5, -3603, '20035012012-153404-3f0--00--', { round: true }], // 3901 N Hoyne: symmetrical flats with shallow white window bays, brick entry porch
  [-2556.9, -3617.3, '202280000120122d04-3f0--00--'], // 3905 N Hoyne: black cornice and porch, stone base bands
  [-2601.7, -3617.4, '20025000050-054004-3f2--01--', { hip: [7, 9.3, 1] }], // 3906 N Hoyne: broad pyramid roof with small dormer, columns, lattice base
  [-2559, -3629.5, '10p18412650-1524-4-3f03-00--', { gable: [4.9, 8.9, 2] }], // 3909 N Hoyne: arched middle window in gable, tall brick chimney
  [-2605.1, -3630, '10o28410650-0544-4-3f0--01--', { hip: [9.5, 12.8, 1] }], // 3910 N Hoyne: wide bracketed eaves, square porch columns, transom windows, brick base
  [-2605.6, -3641.5, '10o27410650-1540-4-3f4--01--'], // 3912 N Hoyne: front gable over the bay, white porch railings
  [-2561.1, -3637.6, '10j27410650-0540-4-3f2--01--', { hip: [7, 8.7, 1] }], // 3913 N Hoyne: black pyramid roof with small dormer, white porch
  [-2561.8, -3646.5, '10t27241650-0540-4-3f01-00--', { gable: [7, 10, 1] }], // 3915 N Hoyne: fan window in gable, cream porch and stairs
  [-2607.6, -3650.9, '30d27000021-18-0-4-3f0--00--'], // 3916 N Hoyne: hedge in front
  [-2557.4, -3655.1, '30c22200521-1220-4-3f0--00--'], // 3919 N Hoyne: new black windows, porch of raw wood
  [-2606.7, -3662.2, '20029000050-020404-3f0--00--', { hip: [8, 10.4, 2] }], // 3920 N Hoyne: stone door surround, chimney at right, iron stair rails
  [-2556.3, -3666.2, '20029000221-020004-3f0--10--'], // 3921 N Hoyne: arched stone doorway, terrace before tall french windows
  [-2607.2, -3671.6, '10t26410650-3824-4-3f4--00--'], // 3922 N Hoyne: corner turret with black cone roof, small gable at right
  [-2607.8, -3681.3, '20128410000-184004-3f4--00--'], // 3926 N Hoyne: white wooden porch, ground floor pale, blue-grey stairs
  [-2560.8, -3684.8, '10l28410650-1240-4-3f4--01--', { hip: [7.5, 11.3, 2] }], // 3929 N Hoyne: white dormer, full white porch, clipped hedge
  [-2559.4, -3694.5, '10t2a410650-1224-4-3f02-00--', { gable: [7.6, 11.4, 2] }], // 3931 N Hoyne: round window in gable peak, recessed upper balcony, porch gable
  [-2608.2, -3699.6, '202275000120182c04-3f8--00--'], // 3932 N Hoyne: grey stone ground floor, black cornice with peaks
  [-2604.9, -3707.9, '10q27410650-1840-4-3f4--00--'], // 3934 N Hoyne: white porch, octagonal window beside the door
  [-2558.8, -3715.9, '30d2a400021-1224-4-3f0--40--'], // 3939 N Hoyne: white balcony over porch with iron railing
  [-2558.1, -3727.3, '20329000050-05440c-3f0--00--'], // 3941 N Hoyne: twin house, two steep wall gables, two parallel stairs
  [-2609.3, -3727.8, '30d28000030-1824-4-3f0--00--'], // 3942 N Hoyne: battlement parapet over bay, white stair railings
  [-2607.3, -3552.6, '30d29010030-1834-4-3f0--00--'], // 3850 N Hoyne Ave: rough greystone front, stepped parapet over the bay, wide stone stairs
  [-2555.6, -3674.2, '20624105550-221404-3f00-00--', { gable: [6.9, 9.5, 1] }], // 3925 N Hoyne Ave: grey panel bay under a tan gable, metal roof, brick and iron fence
  [-2546.8, -3051.5, '20129010021-123404-3f0--80--'], // 3619 N Hoyne Ave 2: glass block basement windows, large tree before the front
  [-2780.4, -1579.9, '20212700500-0--000-1j2--00--'], // 2820-2838 N Leavitt: low brick block behind a concrete wall
  [-2773.9, -1735.5, '501--3---00-02-002-380--00--'], // 2954 N Leavitt: long blank brick wall, raised part at the right
  [-2769.4, -1749.2, '505--3-3500-05-002-380--00--', { round: true, kind: 'industrial' }], // 2956-2958 N Leavitt: plain corner factory building, few windows on this side
  [-2791.6, -2872.1, '20526402050-080804-3f1--10--'], // 3528 N Leavitt: white stone surrounds of ground floor windows and door
  [-2792, -2880.9, '20427300050-182404-3f01-00--', { gable: [7.4, 9.5, 1] }], // 3530 N Leavitt: dark porch gable, black window frames
  [-2745.2, -2880.4, '10v29410650-1224-4-3f02-00--'], // 3531 N Leavitt: pale green front, big arched window in gable, small porch gable
  [-2745.8, -2888.1, '20o29511550-221405-3f0-d00--', { high: 10.501 }], // 3533 N Leavitt: black metal roof, black door, side of dark boards
  [-2790.4, -2890.2, '10p18412650-0840-4-3f02-00--', { gable: [4.9, 8.5, 1] }], // 3534 N Leavitt: white porch with lattice base, leaning tree before
  [-2792.2, -2899.2, '2012a010021-182504-3f0--00--'], // 3536 N Leavitt: yellow brick bands, long pale stairs
  [-2744.1, -2897.7, '20029000121-080505-3f2--10--', { high: 9.101 }], // 3537 N Leavitt: arched upper windows, french windows below, broad stone bands
  [-2791.9, -2907.2, '20428000021-080504-3f0--10--'], // 3540 N Leavitt: dark low mansard, stone bands, iron fence
  [-2747.2, -2910.3, '204280100120122404-3f0--00--'], // 3541 N Leavitt: dark cornice, porch with white columns, wooden steps
  [-2792.2, -2917.4, '20127300030-182004-3f0--00--'], // 3542 N Leavitt: small pointed peak over the bay, full brick porch post
  [-2741.6, -2918.8, '20127010000-080004-3f2--10--'], // 3543 N Leavitt: pale stone frames round windows, iron fence, stone stairs
  [-2782.6, -2944.3, '20437012070-15-404-3f0--00--', { round: true }], // 3548-3550 N Leavitt: raised parapets with stone tops over the bays
  [-2788.3, -3000.6, '20128005121-020405-3f0--10--', { high: 8.901 }], // 3602 N Leavitt: row house, arched window, small iron balcony over the door
  [-2788.6, -3011.6, '20128005121-020405-3f0--10--', { high: 8.901 }], // 3606 N Leavitt: row house, arched window, small iron balcony over the door
  [-2788.6, -3017, '20128005200-020405-3f0--10--', { high: 8.901 }], // 3608 N Leavitt: arched upper window, small iron balcony over the door, row house
  [-2792.7, -3035.4, '20029710021-183404-3f0--00--'], // 3614 N Leavitt: black porch gable on brick posts, blue stairs
  [-2749.2, -3036.4, '20028010000-125404-3f0--00--'], // 3615 N Leavitt: red wooden porch with balcony on top, lattice below
  [-2749.5, -3044.7, '20027010000-123404-3f0--80--'], // 3617 N Leavitt: porch gable painted blue with garland, glass blocks in basement
  [-2749.6, -3052.4, '20128010000-123404-3f0--80--'], // 3619 N Leavitt: white porch gable with ornament, glass blocks in basement
  [-2794.5, -3053.7, '20129001021-020404-3f0--00--'], // 3622 N Leavitt: heavy black cornice, stone door surround, right part stands forward
  [-2749.6, -3067.2, '20715412550-1--504-3f03-00--'], // 3625 N Leavitt: gambrel roof with brown shingles, striped awnings, flower box, arched basement window
  [-2793.7, -3072.2, '20028710021-183404-3f0--00--'], // 3626 N Leavitt: white ornament in porch gable, red brick posts
  [-2751, -3075.4, '10l2c410650-0244-4-3f01-00--'], // 3629 N Leavitt: fan window in gable, high white wooden stairs
  [-2794, -3082.7, '20028710021-183004-3f0--00--'], // 3630 N Leavitt: flat porch roof, big round evergreen before the bay
  [-2753.1, -3082.9, '10j17411650-0204-4-3f01-10--', { gable: [4.5, 7.8, 1] }], // 3631 N Leavitt: round field stones on the lower wall
  [-2794.1, -3091.6, '20127000021-182004-3f0--00--'], // 3632 N Leavitt: dark toothed brick frieze, pale porch posts
  [-2750.4, -3089.2, '20627011021-12-404-3fh--00--'], // 3633 N Leavitt: patterned two-tone brick
  [-2795.7, -3100.8, '20027010021-18340c-3f0--00--'], // 3636 N Leavitt: red porch gable with cream ornament, flower garden
  [-2749.7, -3105.5, '20427000021-0--404-3f2--00--'], // 3637 N Leavitt: black grid windows, tall ground floor window, black metal box bay beside
  [-2794.7, -3110.1, '20927110021-18240c-3f0--80--'], // 3638 N Leavitt: white porch gable with dark ornament, glass block basement
  [-2750.6, -3115.1, '20025012000-080404-3fh--00--'], // 3641 N Leavitt: stone door frame with small pediment, arched basement window, stair window
  [-2794.8, -3119, '20027010021-183404-3f0--00--'], // 3642 N Leavitt: toothed brick frieze, flat porch roof
  [-2751.2, -3123.9, '20416011050-080404-3f0--12--', { hip: [4.5, 7.8, 2] }], // 3643-3645 N Leavitt: bungalow with hipped dormer, corner porch under main roof
  [-2795.1, -3128.3, '20127310021-186404-3f0--00-0'], // 3644 N Leavitt: red metal awning on thin white iron posts
  [-2750.3, -3135.7, '10j29500500-0214-5-3f0--00--', { high: 9.001 }], // 3647 N Leavitt: dark grey brick base, black grid windows, white steps
  [-2796.2, -3137.3, '20127300021-18340c-3f0--00--'], // 3648 N Leavitt: weathered porch gable, white downpipe, concrete stairs
  [-2797.6, -3146, '20527000021-18340c-3f0--00--'], // 3650 N Leavitt: toothed brick frieze, dark porch roof
  [-2750.7, -3144, '10m19412650-0844-4-3f01-20--'], // 3651 N Leavitt: small gable on the porch roof, white wooden stairs
  [-2751.2, -3154.5, '20028000000-183404-3f0--00--'], // 3653 N Leavitt: porch gable with scroll ornament, brick stair walls with stone caps
  [-2796.9, -3155.6, '20028010021-18340c-3f0--00--'], // 3654 N Leavitt: flat porch roof with white edge, broad brick stairs
  [-2802.8, -3164.1, '20127011000-0--404-3f0--00--'], // 3656 N Leavitt: long low corner block
  [-2747.9, -3166.4, '10m28412650-2544-4-3f40-00--', { gable: [7.4, 10.5, 1] }], // 3657 N Leavitt: two front gables, full porch, wide stone stairs
  [-2802.4, -3193, '20125012021-050504-3f0--00--'], // 3700 N Leavitt: long flats, pale stone bands, stone door surround, chimneys
  [-2798.1, -3203, '20028000021-186404-3f0--00-d'], // 3704 N Leavitt: black hipped metal canopy, iron rails
  [-2798.2, -3212, '20128000021-18100c-3f0--00--'], // 3706 N Leavitt: small black metal canopy, pale concrete stairs, hedge
  [-2798.2, -3221.3, '20127000021-182404-3f0--00--'], // 3710 N Leavitt: black porch roof on white posts, black stairs
  [-2797.8, -3229.1, '20027010021-18340c-3f0-f00--'], // 3712 N Leavitt: wooden double doors, flat white-edged porch roof
  [-2759.5, -3250.6, '20437011030-1--404-3f0--00--', { round: true }], // 3715-3721 N Leavitt: tiled roof edges beside the raised centre, corner block
  [-2798.5, -3239.5, '20127300021-183004-3f0--00--'], // 3716 N Leavitt: low porch gable on brick posts, garden before
  [-2798.4, -3259.3, '10r28410650-1240-4-3f41-00--'], // 3720 N Leavitt: white bay on black front, white porch and stairs
  [-2798.1, -3266.9, '20425002250-024004-3f10-00--', { gable: [7, 10.6, 1] }], // 3724 N Leavitt: large arched window under the gable, dark porch roof
  [-2798.2, -3276.4, '10o28410650-1824-4-3f02-00--', { gable: [7.4, 10.8, 2] }], // 3728 N Leavitt: dark purple stairs and railings
  [-2799, -3284, '20128000021-18-504-3f0-a00--'], // 3730 N Leavitt: pale stone bands, white door, concrete stairs
  [-2799.3, -3293, '20128310021-182404-3f0--00--'], // 3734 N Leavitt: white porch columns, ivy on the tree before
  [-2798.1, -3302, '20728101500-080005-3f1--10--', { high: 8.301 }], // 3736 N Leavitt: plain yellow brick front, brick stair walls
  [-2797.6, -3321.8, '200-3412050-053404-3f0--02--'], // 3742 N Leavitt: bungalow, red-brown roof with hipped dormer, corner porch
  [-2761.9, -3323.9, '20228010050-126404-3f0--80--'], // 3743 N Leavitt: gabled dormer over the bay, white railing on turning stairs, glass blocks
  [-2800, -3329.7, '20129010012-182404-3f0--20--'], // 3744 N Leavitt: ornate pale pediment over the porch
  [-2763.8, -3350.5, '5012-310512-08-00223f2--00-0'], // 3747-3753 N Leavitt: dark painted ground floor, red awning at corner door
  [-2799.9, -3340.1, '10o28410650-1824-4-3f02-00--', { gable: [7.4, 11.4, 2] }], // 3748 N Leavitt: white porch railings and stairs, bare tree before
  [-2799.9, -3348.9, '10n2a400650-1224-4-3f01-00--'], // 3752 N Leavitt: orange shingles in the peak and between bay floors
  [-2798.1, -3356.6, '20911415050-050004-3f0-a00--', { hip: [5.5, 6.8, 2] }], // 3754 N Leavitt: painted front, white door surround, side balcony
  [-2802.1, -3404.1, '20029700021-183404-3f0--00--'], // 3804 N Leavitt: flat white-edged porch roof on brick posts, broad stairs
  [-2802.2, -3414.5, '20129310021-182404-3f0--00--'], // 3806 N Leavitt: white porch gable and posts, dark stairs with white rails
  [-2802.5, -3424, '10w27410650-1824-4-3f0--02--', { hip: [7.5, 11.1, 1] }], // 3810 N Leavitt: wide hipped dormer, brown porch roof, green front
  [-2804.5, -3432.4, '20023000050-020004-3f01-10--'], // 3812 N Leavitt: arched ground floor windows with stone surrounds, fan window in gable
  [-2755.3, -3437.6, '30d27000521-1224-4-3f0--00--'], // 3815 N Leavitt: black wooden porch with gable, pale wood door
  [-2802.7, -3442.3, '10q28600650-1840-4-3f4--01--', { hip: [7.6, 11.3, 2] }], // 3816 N Leavitt: wide dormer on the roof, lattice under the porch
  [-2757.1, -3446.5, '30d29500521-1224-4-3f0--00--'], // 3817 N Leavitt: black metal cornice, black porch, stone stairs
  [-2802.9, -3451.2, '10k27410650-1820-4-3f03-00--'], // 3818 N Leavitt: arched triple window in gable, ornament in porch gable
  [-2756.3, -3455.2, '30d28000521-1224-4-3f0--00--'], // 3819 N Leavitt: dark green porch columns, stone stairs
  [-2803.1, -3460.6, '10p27410650-1840-4-3f4--02--', { hip: [7.8, 11.4, 1] }], // 3822 N Leavitt: hipped dormer with two windows, full porch
  [-2756.4, -3464.2, '30e27000521-1224-4-3f0--00--'], // 3823 N Leavitt: dark porch roof
  [-2803.2, -3468.5, '20127010000-182404-3f0--00--'], // 3824 N Leavitt: white porch columns, cream lintels, dark stairs
  [-2756.4, -3472.8, '30d29000550-1224-4-3f0--20--'], // 3827 N Leavitt: pointed stone gable with finial over bay, stone porch columns
  [-2803.4, -3478.9, '10w24410650-1840-4-3f42-00--'], // 3828 N Leavitt: arched window in gable, white porch and picket railings
  [-2757, -3481.6, '30d28000550-1224-4-3f0--20--'], // 3829 N Leavitt: pointed stone gable with finial over bay, black metal porch roof
  [-2804.2, -3486.3, '20038710021-183404-3f0--40--'], // 3830 N Leavitt: brick porch with balcony on top, brick stair walls
  [-2757.2, -3490.7, '30d27000521-1224-4-3f0--00--'], // 3831 N Leavitt: white porch posts, metal porch roof, small crest over bay
  [-2804.4, -3497, '20036710021-123404-3f0--40--'], // 3832 N Leavitt: brick porch with balcony on top, toothed cornice
  [-2757.3, -3499.1, '30d27000521-1220-4-3f0--00--'], // 3835 N Leavitt: brown porch roof, blue-grey steps, round leafy tree
  [-2804.6, -3506.1, '20129300021-182404-3f0--00--'], // 3836 N Leavitt: pale concrete base, dark grey wooden porch and stairs
  [-2757.5, -3509.7, '20725102340-080404-3fh--00--'], // 3837 N Leavitt: two curved parapets, green-black windows, arched basement window, stone door frame
  [-2804.7, -3515, '20028010050-183004-3f0--00--'], // 3840 N Leavitt: small pointed gable over the bay, raised parapet ends, iron fence
  [-2802.9, -3525.2, '20125412530-220004-3fl--00--'], // 3842 N Leavitt: white boxed upper window with small cornice
  [-2758.3, -3526.1, '10j25410650-0240-4-3f22-20--'], // 3843 N Leavitt: low pediment along the whole porch
  [-2805.4, -3532.1, '20228710012-182404-3f0--00--'], // 3846 N Leavitt: small pointed peak over the bay, sloping porch roof
  [-2759, -3535, '10p29401650-022c-4-3f11-00--'], // 3847 N Leavitt: pale stone base, board gable, side chimney
  [-2803.4, -3541.2, '20529000062-020405-3f2--10--', { high: 9.801 }], // 3848 N Leavitt: steep gable at right, slate roof with arched dormers
  [-2758.4, -3543.8, '20028010000-122404-3f0--80--'], // 3849 N Leavitt: wide white porch roof, dark steps, glass blocks
  [-2802.8, -3552.5, '10q27410650-1540-4-3f4--02--', { hip: [7, 9.5, 1] }], // 3850 N Leavitt: hipped dormer, white porch, stairs run sideways, lattice base
  [-2758, -3552.9, '20028412521-281404-3f0-f00--'], // 3851 N Leavitt: white framed window bay with own cornice, wide wooden door
  [-2761.2, -3561.1, '20013412050-080404-3f0--12--', { hip: [4, 6.5, 1] }], // 3853 N Leavitt: bungalow, brown roof, hipped white dormer, corner porch
  [-2812.6, -3566.7, '40431312030-050004-3f0--00--', { round: true }], // 3854-3858 N Leavitt: symmetrical flats, raised end blocks with small peaks, recessed middle
  [-2757.9, -3570.5, '20029410012-182404-3f0--00--'], // 3857 N Leavitt: dentilled brick cornice, white porch roof, long stone stairs
  [-2754.1, -3600, '20229001050-05440c-3f0--00--', { round: true }], // 3901 N Leavitt: twin house, two brick gables, slate roof, white porch columns
  [-2759.5, -3622.8, '20029000030-080c04-3f2--00--'], // 3909 N Leavitt: stone base, stone stairs with solid walls, stone parapet ornaments
  [-2759.8, -3632, '10q28410650-1224-4-3f01-00--', { gable: [7.4, 11.2, 1] }], // 3911 N Leavitt: white porch with gable, shingled dark gable
  [-2758.6, -3641, '20129000021-123404-3f0--00--'], // 3915 N Leavitt: dark stairs, deep porch
  [-2760.3, -3651.6, '204280---50-054004-3f0--01--'], // 3917 N Leavitt: porch with pale columns, dormer on the roof
  [-2759.5, -3661, '20229010000-121404-3f0--a0--'], // 3921 N Leavitt: dark gabled wooden hood over door, glass blocks in basement
  [-2760.7, -3670.8, '10k18411650-2220-4-3f02-00--'], // 3925 N Leavitt: shingled gable top, white wooden stairs
  [-2762, -3679.5, '10m25418650-0540-4-3f03-00--'], // 3927 N Leavitt: full width balcony with white railing over porch
  [-2762.2, -3690.5, '10o18411650-1220-4-3f02e00--'], // 3931 N Leavitt: porch gable, orange-brown door, concrete stairs
  [-2762.1, -3706.7, '10j27410650-1540-4-3f42-00--', { gable: [7, 11, 2] }], // 3937 N Leavitt: brown wooden porch rail and stairs, flared shingled gable
  [-2763, -3716.2, '10p28411650-0540-4-3f01-00--'], // 3939 N Leavitt: white gable, white stairs, black iron porch rail
  [-2760.4, -3725.4, '20728130312-122404-3f0--80--'], // 3943 N Leavitt: glass blocks in the basement, stands by an alley
  [-2795.3, -3046, '10j29500550-0814-4-3f00-00--', { gable: [7.4, 10.2, 177] }], // 3618 N Leavitt St: slim vent in white gable, black windows, iron fence
  [-2747.8, -3061, '10p26402550-221c-4-3f00-00--', { gable: [6.9, 8.8, 2] }], // 3623 N Leavitt St: tall glass strip over both floors, stone base, flat black canopy
  [-2797, -3063.9, '20127010012-182404-3f0--00--'], // 3624 N Leavitt St
  [-2755.3, -3517.2, '20128010021-122404-3f0--00--'], // 3839 N Leavitt St: white wooden porch and stairs, green porch floor
  [-2758.8, -3697.1, '60r27401550-282c-4-3f0--00--', { hip: [7.4, 9.2, 1] }], // 3933 N Leavitt St: black panel front beside white boards, pale rough stone base, iron fence
  [-2792.8, -2862.4, '60j27505550-0814-4-3f10-00--', { gable: [7.4, 10.2, 179] }], // 3524 N Leavitt St 2: sharp white gable, metal side roof, iron fence
  [-2025.3, -3041.5, '500--005321-05-003-3d0--00--', { kind: 'industrial', high: 6.901 }], // 3614-3616 N Lincoln: long low brick front, taller dark brick building beside
  [-2029.3, -3054, '5052-3-5300-05-102-3d0--80--'], // 3618 N Lincoln: large glass block windows upstairs, white sign band
  [-2031.4, -3064.1, '20111011540-050004-3d0--00--', { high: 4.501 }], // 3620 N Lincoln: orange brick infill, white roll gate, crenels beside low gable
  [-2036.1, -3078.2, '504--013530-02-002-3d0--00--'], // 3628 N Lincoln: long low front with small windows, stone door frames
  [-2088.1, -3156.2, '204-13-5540-050104-3d0--00--'], // 3656-3658 N Lincoln: arched parapet with end piers, glazed roll gate, striped brick
  [-2124.4, -3249, '5034-002062-05-002-3d0--00--'], // 3720-3722 N Lincoln: stone balustrades, dormers in dark mansard, brick piers above roof
  [-2168.1, -3414.1, '504--000500-05-002l3d0--00--'], // 3801-3805 N Lincoln: long corner building, brick shopfronts
  [-2159.9, -3434.7, '5033-700500-0--00273d0--00-d'], // 3807 N Lincoln: black awning over whole ground floor
  [-2171.6, -3447, '4004-018021-0--002-3d0--00-4'], // 3813 N Lincoln: open loggias in the middle, taller end towers, green awnings
  [-2225.8, -3446.3, '5072-012330-02-102-3d1--00e-'], // 3822 N Lincoln: dark brown shopfront, brick panels in parapet, dark band
  [-2229.2, -3452.9, '5072-011330-05-002-3d0--00e-'], // 3824 N Lincoln: dark brown shopfront, brick panels in parapet
  [-2234.2, -3459.1, '50t3-501500-08-002-3d1--00d-'], // 3826 N Lincoln: blue-grey painted brick, black glass shopfront, old stone pilasters
  [-2238.6, -3465.7, '5034-008070-08-80273d8--00--'], // 3828 N Lincoln: open loggias in brick wall, pale stone ground floor, penthouse set back
  [-2245.6, -3472.7, '501--000030-08-002-3d0--00-d'], // 3830-3832 N Lincoln: rounded corner, crenellated parapet, black awning at corner
  [-2218.4, -3511.5, '507--100330-05-00223d0--00--'], // 3839-3841 N Lincoln: corner building, dark awnings, raised corner parapet
  [-2222.1, -3525.5, '5003-001021-0--102l3d0--00-7'], // 3843-3845 N Lincoln: cream terracotta frames round window fields, striped and blue awnings
  [-2227.9, -3539.8, '5003-010012005-102-3d0--00d-'], // 3847-3849 N Lincoln: dark cornice at both ends, stone bands, black shopfront
  [-2277.3, -3545.3, '507--002030-0--012-3d0--00--', { sells: 'clothes' }], // 3854-3860 N Lincoln: twin front with white terracotta edges and diamonds
  [-2282.7, -3560, '10j2-502500-08-0-2-3d0--00d-'], // 3862 N Lincoln: metal awning over the upper window, black shopfront
  [-2306.7, -3614.3, '501--405570-0--00223d0--00--'], // 3900-3902 N Lincoln: part of parapet painted red, terracotta ornament
  [-2266.8, -3629.3, '5062-012040-05-80213d8--00--'], // 3905-3907 N Lincoln: ornate stone niche window, arched stone ground floor, black balconies
  [-2316.2, -3620.4, '501--005570-05-002-3d0--80--'], // 3908-3910 N Lincoln: terracotta crest and pilasters, glass blocks beside door
  [-2273.5, -3644.1, '5082-010512-0--002e3e0--00--'], // 3911 N Lincoln: cream painted front, long shop window
  [-2286, -3649.7, '5092-110500-12-003e3e4--00--', { high: 7.901 }], // 3915 N Lincoln: metal awning over the shop, shallow bay
  [-2288.5, -3657.1, '5003-610021-15-00273e4--00--'], // 3919 N Lincoln: green metal bay with red ornament, orange-red cornice
  [-2312.7, -3709.2, '504--600021-02-00213e2--804-'], // 3937 N Lincoln: corner building, dark green shopfront, glass blocks
  [-2313.9, -3720.2, '10j--412650-02-0-2c3e1--00--'], // 3939 N Lincoln: navy awning, dark brown ground floor
  [-2324.4, -3723.1, '5003-010000-12-20223e4--00-a'], // 3941 N Lincoln: stone quoins round windows, white awning, white side door
  [-2368, -3735, '5022-010000-3--002-3e4--00--'], // 3948-3958 N Lincoln: two pale bays upstairs, round corner turret, pink shopfront
  [-2157.6, -3252.2, '20012703300-0--000-3g0--00--'], // 3726 N Lincoln Ave: low long brick building
  [-2967.7, -1759.4, '10q26411650-0--0-4-3800-00--'], // 2962 N Oakley: brick ground floor under grey siding, iron fence
  [-2968.2, -1767, '10j17411650-1--4-4-3802-00--'], // 2966 N Oakley: bay window with its own dark roof, iron fence
  [-2922.4, -1774.1, '10v27410650-3510-4-3800-00--'], // 3001 N Oakley: polygonal glazed corner turret with dark panels, white shingles above
  [-2922.9, -1781.8, '10j27412650-0810-4-3810700--'], // 3003 N Oakley: tall two-floor window field with dark panels, front terrace, blue door
  [-2922.8, -1789.4, '10k294--5---02-0-4-380--00--'], // 3005 N Oakley: very tall window of many panes, white stairs, iron fence
  [-2970.9, -1811.1, '10y18415650-0810-4-3802700--', { gable: [5.6, 9.6, 1] }], // 3012 N Oakley: blue door and stair rails, green metal awning over basement
  [-2927.3, -1820.3, '10n26410650-0210-c-3821c00--'], // 3017 N Oakley: grey double door under a small shingled roof, iron fence
  [-2972.3, -1828.9, '10j19511250-1824-4-3801000--', { gable: [5.3, 9.5, 1] }], // 3018 N Oakley: arched gable window, red door, black trim lines, iron fence
  [-2924.8, -1835.4, '10u194--650-0224-4-3802-20--', { gable: [6, 9.7, 1] }], // 3021 N Oakley: white small porch gable, black square window, dark steps
  [-2929.4, -1843.3, '10q27240650-1205-c-3802010--'], // 3023 N Oakley: two orange-red doors, tan shingled gable and roof band, arched gable window
  [-2971, -1847.3, '10j19402650-0540-4-3802-00--', { gable: [4.7, 8.6, 1] }], // 3024 N Oakley: white wooden porch and stairs, black windows
  [-2929.1, -1851.5, '10p17411650-1224-4-3802-00--'], // 3025 N Oakley: shutters at gable window, green roof strip, iron fence
  [-2933.4, -1860.3, '10u-8412650-052c-4-380--00--'], // 3029 N Oakley: brown roof with two small dormers and large gable, stone base and chimney
  [-2976.1, -1899.7, '20037011050-050404-380--00--'], // 3044 N Oakley: twin gables in parapet, arched ground floor windows, small iron balconies
  [-2976.4, -1915, '20037002050-050c04-380--10--'], // 3046-3048 N Oakley: rows of three arched windows on the ground floor, stone base, iron fence
  [-2972.3, -1927, '10j17411650-1810-4-3802-00--', { gable: [4.8, 8.9, 180] }], // 3050 N Oakley: shingled gable, brown roof strip over ground floor
  [-2975.9, -1934.7, '20232712500-0-5004-380--00--'], // 3052 N Oakley: wide brick balconies, overhanging brick box at the top
  [-2927.3, -1990.6, '30g13712550-0220-4-3800-00--'], // 3105 N Oakley: dark red gable, rough black and white stones
  [-2949.6, -3052.1, '20027010000-123004-3f0--00--'], // 3621 N Oakley: white porch gable, red wooden steps, ivy tree before it
  [-2951, -3061.3, '20127000000-12340c-3f0-a00--'], // 3625 N Oakley: two white doors, brown wooden steps
  [-2994.8, -3069.7, '20028000030-183404-3f0--00--'], // 3626 N Oakley: red porch roof, crenellated parapet, brick stair walls
  [-2951.4, -3070.7, '20027040000-12340c-3f0--80--'], // 3627 N Oakley: metal porch roof, pale blue steps, glass blocks in basement
  [-2996.4, -3077.6, '20029010000-183404-3f0--40--'], // 3630 N Oakley: balcony rail over the porch
  [-2951.5, -3079.6, '20028010000-12340c-3f0--00--'], // 3631 N Oakley: white porch gable, grey steps, clipped hedge
  [-2996.4, -3086.8, '20028000000-182404-3f0--00--'], // 3632 N Oakley: white porch with gable, white wooden rails
  [-2951.8, -3088.5, '20028010000-12340c-3f0--00--'], // 3633 N Oakley: white porch roof, grey steps, red iron rails
  [-2996.7, -3095.6, '20128300000-183004-3f0--00--'], // 3636 N Oakley: metal porch roof, iron fence, clipped shrubs
  [-2950.9, -3097.8, '30d27010521-1234-c-3f0--00--'], // 3637 N Oakley: rough stone porch piers, white porch gable, brown wooden steps
  [-2995.9, -3106.1, '20029010000-18340c-3f0--00--'], // 3638 N Oakley: white porch roof edge, brick stair walls
  [-2950.4, -3107.3, '20128000000-12340c-3f0--00--'], // 3639 N Oakley: black porch roof edge, dark steps
  [-2995.9, -3113.7, '20028000000-183404-3f0--00--'], // 3642 N Oakley
  [-2951.2, -3116.1, '30d26000521-1234-4-3f0--00--'], // 3643 N Oakley: dark porch gable, iron fence with hedge
  [-2995.9, -3124.5, '20128000000-18140c-3f0--20--'], // 3644 N Oakley: small dark hood over two doors
  [-2951.4, -3125.2, '20026040000-122404-3f0--80--'], // 3645 N Oakley: glass blocks in basement, brick arch frieze
  [-2997.2, -3132.2, '20b28100000-182504-3f0--00--'], // 3648 N Oakley: white painted brick with grey bands, black windows and door
  [-2951.6, -3134.2, '20029010000-123404-3f0--00--'], // 3649 N Oakley: wide stone stairs, deep brick porch
  [-2997.7, -3141.5, '20028010000-183004-3f0--40--'], // 3650 N Oakley: balcony on porch roof
  [-2952.9, -3143.7, '20028000000-122404-3f0-f00--'], // 3651 N Oakley: dark porch roof, wide wooden door, dark steps
  [-2997.3, -3153.4, '20025002530-020404-3fh--00--'], // 3654 N Oakley: crenellated parapet, lower entrance part at left, iron fence
  [-2951.8, -3152.7, '20028010000-12240c-3f0--80--'], // 3655 N Oakley: white porch with gable, stone keystones over windows, glass blocks
  [-2947.6, -3163.3, '20125011000-050404-3f0--00--'], // 3657 N Oakley: long front with small chimneys on the roof, stair window in middle
  [-2947.8, -3192, '20125011000-050404-3f0--00--'], // 3701 N Oakley: long front, small chimneys on the roof, stair window in middle
  [-2952.9, -3199.8, '20027000000-126404-3f0--00-d'], // 3703 N Oakley: black rounded awning over entry
  [-2953.1, -3209.1, '20028010000-121404-3f0--80--'], // 3707 N Oakley: glass block window over the door, pale stone stairs
  [-2954.4, -3227.2, '20727012040-0--404-3f0--80--'], // 3715 N Oakley: curved crest on parapet, arched glass block basement window
  [-2953.8, -3237.6, '20027000000-123004-3f0-200--'], // 3717 N Oakley: cream porch gable, orange wood door
  [-2954.7, -3245.3, '20527002530-0--414-3f0--00--'], // 3719 N Oakley: small gable in parapet, stone diamonds, arched basement window
  [-2954, -3263.6, '20028000030-123404-3f0--00--'], // 3725 N Oakley: crenellated parapet, black windows, white stair wall
  [-2954.6, -3274.3, '20731032340-081004-3fh--00--'], // 3729 N Oakley: added top floor set back behind curved parapet
  [-2954.3, -3282, '2032a005050-021404-3f1--00--'], // 3731 N Oakley: roof curves over arched upper window, curved black hood, chimney
  [-2955.7, -3291.2, '20128010000-12240c-3f0-280--'], // 3733 N Oakley: white porch roof edge, orange wood doors, glass blocks in basement
  [-2954.7, -3300.7, '20028000000-123404-3f0-000--'], // 3737 N Oakley: dark porch roof, red door, brick stair walls
  [-2955.7, -3310, '20028000012-123404-3f0--00--'], // 3741 N Oakley: dark porch roof, iron fence, magnolia before the bay
  [-2956.4, -3318.7, '20028050000-123004-3f0--00--'], // 3743 N Oakley: orange brick porch piers, wooden steps
  [-2956.7, -3326.5, '20128000000-122404-3f0--80--'], // 3745 N Oakley: round grey porch columns, grey steps, glass blocks in basement
  [-2956.7, -3337.3, '20027020012-122504-3f0--00--'], // 3749 N Oakley: red wooden steps, white porch rails, bands of pale stone
  [-2955.7, -3346.2, '60j29405562-222c-5-3f0--00--', { high: 9.601 }], // 3751 N Oakley: grey boards at the sides, pale stone base, iron fence
  [-2955.9, -3355.3, '20028010021-126404-3f0--80-0'], // 3755 N Oakley: red awning over the porch, glass blocks in the basement
  [-2952.7, -3365.2, '20121311321-050004-3f0--00--'], // 3757 N Oakley: long plain side of a corner building, small stair window
  [-3005.4, -3393.3, '20125011530-020404-3fh--00--'], // 3800 N Oakley: lower entrance part at left, stone door frame with arch
  [-2952.9, -3394.7, '20121311321-050004-3f0--00--'], // 3801 N Oakley: long plain corner building, three chimneys
  [-2957, -3401.9, '20029000012-123504-3f0--00--'], // 3803 N Oakley: wide porch on brick piers, bands of pale stone
  [-3003, -3401.7, '20127010000-182404-3f0--00--'], // 3804 N Oakley
  [-3004.9, -3410.9, '10y28501550-0214-4-3f10-00--'], // 3806 N Oakley: wood clad gable part beside dark grey brick, black grid windows
  [-2956.9, -3410.3, '10t29411650-082c-4-3f10-20--'], // 3807 N Oakley: stone base, small gabled porch, lighter blue gable
  [-2956.3, -3421.3, '10k29212650-2244-4-3f40-00--'], // 3809 N Oakley: two green shingled gables, brown wooden stairs, pale chimney
  [-3005.2, -3420.1, '10q26412650-0824-4-3f00-00--'], // 3810 N Oakley: white panelled bay, porch with gable
  [-2957.4, -3430.1, '20129010030-123404-3f0--80--'], // 3813 N Oakley: battlements over the bay, glass blocks in the basement
  [-2959, -3437.9, '20021002030-220004-3fh--00--'], // 3815 N Oakley: stepped parapet, small stair window at the left
  [-3003.9, -3437.3, '20122000000-182004-3f0--00--'], // 3816 N Oakley: brick wall round an upper balcony
  [-3002.4, -3446, '20128012521-080c04-3fh--00--'], // 3818 N Oakley: tan stone basement front, small gable in parapet
  [-2957.3, -3448.1, '20029000012-123404-3f0--00--'], // 3819 N Oakley: dark porch roof, stone steps with iron rail
  [-3004.3, -3456.4, '10v28210650-1820-4-3f02-00--'], // 3822 N Oakley: gambrel roof with shingles, porch with cream posts
  [-2958.5, -3455.8, '20225012030-220404-3fh--80--'], // 3823 N Oakley: glass block basement window, stair window at the left
  [-3006, -3464.3, '20027700000-18340c-3f0--00--'], // 3824 N Oakley: green porch roof edge, two pale curtained doors
  [-3003.3, -3475, '10q2a412650-022c-4-3f00-00--', { gable: [7.4, 10.7, 2] }], // 3828 N Oakley: white oval window, stone porch base, pale panelled bay
  [-2960.5, -3476, '10j28410650-1220-c-3f01f00--'], // 3829 N Oakley: two wooden doors, green shingled skirt over the porch
  [-3007, -3483.4, '10o28411650-0240-4-3f10-00--'], // 3830 N Oakley: brown shingled gable, white porch columns and steps
  [-2957.8, -3484.4, '20029010012-122404-3f0--80--'], // 3831 N Oakley: glass block basement windows, iron porch rails
  [-2958.3, -3494, '30d29000021-1224-4-3f0--00--'], // 3833 N Oakley: wide dark steps with horizontal rails, black porch roof
  [-3003.7, -3493.3, '20028000000-18240c-3f0--00--'], // 3834 N Oakley: black porch, two pale doors
  [-3004.6, -3502.2, '10o17412650-1824-4-3f03-00--'], // 3836 N Oakley: white porch with gable and white stairs
  [-2960.5, -3503, '20413412050-020004-3f0--12--'], // 3837 N Oakley: bungalow, hipped dormer, white stone blocks in the brick
  [-3003.4, -3513, '20529001050-021404-3f10-00--'], // 3840 N Oakley: two stepped gables, pinkish wood door, side chimney
  [-2958.5, -3510.6, '20029020012-123504-3f0--00--'], // 3841 N Oakley: wide porch on brick piers, bands of pale stone
  [-3005.6, -3520.6, '20028705500-020404-3f1--10--'], // 3844 N Oakley: very large dark windows, modern plain front
  [-2962.1, -3530.3, '20129012050-222405-3f0--00--', { high: 10.501 }], // 3845 N Oakley: steep dark roof, narrow stone porch
  [-3005.7, -3530.4, '20q29000062-122404-3f0--20--'], // 3846 N Oakley: slate roof edge with small gable, pale stone porch column
  [-3006.1, -3538.1, '20028000030-183504-3f0--00--'], // 3848 N Oakley: white dentil band under crenellated parapet, dark steps
  [-2959.3, -3539.8, '20723412550-080404-3f0--80--'], // 3849 N Oakley: three stepped glass block strips, tan stone panels between windows
  [-2960, -3548.7, '10v29211650-2844-4-3f40-00--'], // 3851 N Oakley: wide porch with stone piers and broad stone steps
  [-3006, -3547.1, '2002a002050-02-c04-3f11-00--'], // 3852 N Oakley: steep brick gable, stone base, slate roof
  [-3007, -3557.2, '20128000040-183504-3f0--00--'], // 3854 N Oakley: white wooden stairs and rails, lattice, many thin stone bands
  [-3013.6, -3566.5, '501--010040-12-002-3f4--004-'], // 3856 N Oakley: rounded corner, pale green shop front, raised curved parapet
  [-2960, -3558, '60j25500530-0214-4-3f0--00--'], // 3857 N Oakley: big black picture window in a one-storey bay, arched basement window
  [-2957.4, -3567.8, '20716412050-0--404-3f0--01--', { hip: [4.4, 7.5, 1] }], // 3859 N Oakley: bungalow, wide row of windows, white gabled dormer, hedge
  [-2952.6, -3595.9, '20122011330-0--004-3f0--00--', { round: true }], // 3901 N Oakley: plain brick side, small stone ornaments at the parapet
  [-3012.1, -3602.3, '10p26412650-0840-4-3f0--00--', { hip: [6.8, 8.7, 2] }], // 3902 N Oakley: white wooden stairs
  [-2962.3, -3611.5, '20427300350-282404-3fg0-00--', { gable: [7.4, 11.1, 2] }], // 3905 N Oakley: round vent in the brick gable, columned porch
  [-3005.8, -3621.5, '10t19410650-1820-4-3f02-00--', { gable: [5.1, 9, 2] }], // 3908 N Oakley: dark blue shingled gable, white arched porch, white stair rails
  [-2961.1, -3621.4, '20237010012-122104-3f0--00--'], // 3909 N Oakley: metal porch roof, pale stone bands
  [-3007.5, -3629.1, '10w28240650-1824-4-3f01-00--'], // 3912 N Oakley: cream dentil trim, porch with gable, shingled gable
  [-2963.6, -3631.4, '10o27410650-1220-c-3f02000--', { gable: [7.6, 11.2, 2] }], // 3913 N Oakley: two red doors, white porch rails
  [-3009.1, -3636.8, '20128010000-183004-3f0--00--'], // 3914 N Oakley: triple window over the porch, brick stair walls
  [-2962.4, -3639.9, '60o28500550-122c-4-3f01-00--'], // 3915 N Oakley: grey shingled gable with black edges, pale stone base
  [-3008.6, -3647.3, '10k27410650-1840-4-3f4--02--', { hip: [7, 10.7, 1] }], // 3918 N Oakley: hipped dormer, white porch rails, red steps
  [-2963, -3649.3, '20129310040-122404-3f0--00--'], // 3919 N Oakley: crooked stone stairs, curved parapet over the bay
  [-2963, -3658.5, '20129010012-122404-3f0--00--'], // 3921 N Oakley: white posts on brick piers, small porch gable
  [-3008.3, -3656.3, '10q27410650-1824-4-3f01-00--'], // 3922 N Oakley: white porch and stairs, large dark gable
  [-3008.4, -3665.5, '10m29240650-1824-4-3f02-00--', { gable: [7.4, 11.2, 1] }], // 3924 N Oakley: porch with gable, white stairs, shingled gable top
  [-2963.6, -3667.7, '10y27210650-1220-4-3f03-00--'], // 3925 N Oakley: red shingled porch gable, red steps, cream cornice
  [-3007, -3674.7, '10v28410650-1840-4-3f41-00--'], // 3926 N Oakley: full porch with white posts, big evergreen shrubs
  [-2962.6, -3676.5, '20025012050-280404-3fh--00--'], // 3927 N Oakley: green tile roof edge, stepped brick end wall, ornate door frame
  [-2962.5, -3683.6, '20025032040-220414-3fh-700--'], // 3931 N Oakley: carved shield between floors, blue door with arched stone
  [-3009.6, -3693.5, '10o29401650-082c-4-3f0--00--'], // 3932 N Oakley: dormer on dark roof, pale stone base, chimney at left
  [-2962.4, -3692.4, '10t28412650-282c-4-3f00-00--', { gable: [7.4, 10, 2] }], // 3933 N Oakley: small gabled dormer, pale stone base, cream gable
  [-3009, -3702.3, '10y26240650-1820-4-3f02-00--'], // 3936 N Oakley: dark trim line under gable, wooden stairs
  [-2962.6, -3703.1, '20129000021-084404-3f0--00--'], // 3937 N Oakley: white wooden porch, pale stone panels under the roof edge
  [-3008.6, -3712.8, '10u18411650-0820-4-3f02000--'], // 3938 N Oakley: porch gable with white scroll ornament, red door
  [-2963.1, -3710.6, '20628010012-182504-3f0-400--'], // 3939 N Oakley: green front door, pale stone bands
  [-2965, -3723.2, '10z2c410650-1224-4-3f03-00--', { gable: [7.9, 11.9, 179] }], // 3941 N Oakley: white wooden stairs and porch, small door under the porch
  [-3010.9, -3722.7, '10j27502550-2844-4-3f40-00--'], // 3942 N Oakley: black roofs and windows, two stepped gables, small porch gable
  [-2924.7, -1812.2, '20927105000-080404-380--10--'], // 3013 N Oakley Ave: modern grey brick, large dark window group with stone panels, iron fence
  [-2923.7, -1827.6, '60j27500550-0814-4-3801-00--', { gable: [7.3, 9.2, 1] }], // 3019 N Oakley Ave: two staggered white gables with dark edges, dark brick base
  [-2997.9, -3060, '20429000062-081404-3f0--00--'], // 3624 N Oakley Ave: dark mansard roof, stairs behind a solid brick side wall
  [-2951.1, -3218, '20725012040-081404-3f1--80--'], // 3711 N Oakley Ave: curved parapet, glass block basement window under flat arch, recessed entry wing
  [-2951.8, -3254.5, '20128000021-122504-3f0--00--'], // 3723 N Oakley Ave: bands of pale stone, white stair rails
  [-2955.5, -3466.7, '20929012021-020404-3f1--10--', { high: 8.901 }], // 3825 N Oakley Ave: steep dark mansard with round dormers, wide stone stairs
  [-2957.7, -3520.7, '60j22402550-0210-4-3f10-00--', { gable: [7, 9.5, 1] }], // 3843 N Oakley Ave: unfinished, white building wrap, double gable
  [-3011.7, -3609.8, '10j28500550-0814-4-3f20-00--', { gable: [7.4, 9.5, 1] }], // 3906 N Oakley Ave: dark brick base, lamps between the windows
  [-3010.7, -3683, '10j29500550-0824-4-3f00-00--', { gable: [7.2, 9.5, 1] }], // 3930 N Oakley Ave: dark brick base, small metal porch roof, white chimney
  [-1937.5, -3073.9, '20725030012-126404-3fg--00-e'], // 3623 N Ravenswood: small brown awning over the door
  [-1939.3, -3082.9, '10v17611550-0225-4-3f00-80--'], // 3625 N Ravenswood: green striped awning, green wooden stairs, glass block basement
  [-1939.4, -3090.1, '10j12412650-2220-4-3d0--00--'], // 3629 N Ravenswood: white wooden stairs, iron fence
  [-1939.5, -3096.7, '20428010021-123505-3d0--00--', { high: 8.301 }], // 3631 N Ravenswood: pale stone band at the top, white stair rails
  [-1939.8, -3128, '10k22410650-12-0-4-3f01-00--'], // 3641 N Ravenswood: tall conifer in front
  [-1940.7, -3135.7, '10j19415650-0244-4-3f01-00--', { gable: [5.1, 8.8, 2] }], // 3643 N Ravenswood: shallow gable, wide white porch with stairs
  [-1940.4, -3143.4, '10k294--650-0-50-4-3f01-00--'], // 3645 N Ravenswood: flower-shaped window in the gable, wooden porches on both floors
  [-1949.4, -3732.6, '10j18412650-0204-4-3f02-00--'], // 3939 N Ravenswood: steep gable, white stairs, basement door at the right
  [-1949.3, -3739.9, '10j28410650-0844-4-3f20-00--'], // 3941 N Ravenswood: turned white stairs, lattice under the porch
  [-2461.6, -1739.1, '40141012030-050004-380--00--', { round: true }], // 2948-2958 N Seeley: courtyard-size flat block, raised parapet at both ends
  [-3121.4, -1842.9, '7072-102500-12-002l1r0--00--', { kind: 'industrial' }], // 3025 N Western: curved brick corner, brick pylon at the right
  [-3146.7, -3138.3, '500--1---00-08-102-3f0--00--'], // 3645-3651 N Western: metal band along the top, pale glazed front at the right
  [-3153.3, -3149.3, '50q--411012-0--002-3f0--00--'], // 3655 N Western: dark blue side wall with painted figure
  [-3142.6, -3395, '504--5---00-05-00223f0--00--'], // 3801 N Western: low store set back behind a parking lot
  [-3155.7, -3408.3, '504--011050-08-00263f1--00-0'], // 3807 N Western: short shingled roof between brick end walls, red awning
  [-3154.9, -3417.3, '501--012000-02-00211n1--00--'], // 3811 N Western: stone ornaments near the parapet
  [-3151.9, -3511.7, '4063-010030-22-002-1n4--00-7'], // 3839-3843 N Western: battlement parapet with stone ornaments, blue awning
  [-3136.9, -3715.1, '4004-012021-15-802-1nc--00-d'], // 3937-3945 N Western: pale stone ground floor, black awning
  [-3140, -3453.7, '60o--6--550-05-0-2-1n0--00--'], // 3819 N Western Ave: low building with stepped small gable, green edges and lamps
  [-2121.3, -1631, '10n25410650-2508-4-3g0--00--'], // 2919 N Wolcott: small gable in the middle, white stairs, stone base
  [-2158.3, -1917.1, '10p17111650-0224-4-3g11-80--', { gable: [4.4, 8.5, 1] }], // 3042 N Wolcott: broad low gable, glass blocks, narrow side porch
  [-2158.9, -1941.4, '10j12412600-0--0-4-3g0--00--'], // 3050 N Wolcott: long low wall, dark green shutters
  [-2160.8, -2006, '207-2111340-0--014-380--00--'], // 3104-3106 N Wolcott: raised curve in the parapet, small diamond ornaments
  [-2165.4, -2108.8, '10j224116---0240-4-3g1--00--'], // 3144 N Wolcott: wide white porch on stone piers
  [-2174.3, -2306.4, '10v284106---1814-4-3g0--80--'], // 3238 N Wolcott: white stairs, glass blocks in the brick basement
  [-2178.3, -2322.1, '10v29411650-084014-3g00-00--'], // 3244 N Wolcott: diamond board pattern in the gable, small porch gable
  [-2176.8, -2343.4, '20439010012-182604-3g0-000--'], // 3250 N Wolcott: red door, stone quoins, black hipped porch roof
  [-2185, -2909.1, '20227000512-180404-3g0--80--'], // 3536 N Wolcott: yellow brick pattern under the cornice, glass blocks
  [-2185.1, -2928, '20227010512-180404-3g0--00--'], // 3542 N Wolcott: stone door frame, steps between brick walls
  [-2183, -2956.7, '40135012050-150404-3g0--10--', { round: true }], // 3546-3548 N Wolcott: arched entrance, small half-timbered gable over the bay
  [-2152.5, -2958.2, '5063-0------0--00263g0--00-d'], // 3547-3549 N Wolcott: black awning over the storefront
  [-2183.5, -3057.9, '20426501550-050004-3f0--10--'], // 3616 N Wolcott: white stucco gable at left, brick chimney, brick gate posts
  [-2154.7, -3119.6, '20237002070-0--404-3f0--00--', { round: true }], // 3635-3641 N Wolcott: closed basement windows, long blank brick at the left
  [-2151.4, -3146.3, '20332010030-123004-3g0--00--'], // 3649 N Wolcott: battlement parapet, small porch with pale roof
  [-2184.9, -3162.7, '20527310330-18-404-3f0--00--'], // 3650-3654 N Wolcott: stands by an alley
  [-2188.3, -3215.8, '20025012030-050404-3f0--00--', { round: true }], // 3706-3708 N Wolcott: arched stone doorway, stair window above, battlement parapet
  [-2189.1, -3235.8, '201370123---12-404-3g0--00--'], // 3710 N Wolcott: corner building beside an alley
  [-2154.5, -3264.4, '202280------08-404-3g0-a80--'], // 3721 N Wolcott: white door, glass blocks in the basement
  [-2154.6, -3273.1, '20027011000-082004-3g1--20--'], // 3723 N Wolcott: white gabled porch with white wooden stairs
  [-2198.6, -3348.3, '20121012030-080004-3d0--00--'], // 3748 N Wolcott: raised parapet in the middle, corner of an alley
  [-2197.2, -3362.4, '10o27410650-1824-4-3d00-00--', { round: true }], // 3750-3752 N Wolcott: steep plain gable, small porch gable
  [-2166, -3649.9, '10n-3211650-0--4-4-3e0--00--'], // 3915 N Wolcott: plain narrow gable beside an alley, red wooden fence
  [-2165.5, -3736.9, '20118011050-180404-3e02-00--'], // 3943 N Wolcott: steep roof, brown boards in the gable, stone squares over bay
  [-2309, -3109.4, '20626501050-250404-3f00-10--', { round: true }], // 1940 Patterson: black metal bay under a brick gable, pale stone door frame
  [-2016.3, -3015, '50b--4---00-0--002-3d0--00--'], // 1800-1808 W Addison: long blank white wall with one low wide window
  [-2065.8, -3017.8, '30e--0---00-0--0-2-3f0--00--'], // 1822-1824 W Addison: rough pale stone front with two storefronts
  [-2068.4, -2964.8, '10v26410650--820-4-3f00-00--'], // 1825 W Addison: big fir before the left half
  [-2078.2, -2962, '20035010050-080c04-3f02-00--'], // 1827 W Addison: pale stone gable, fluted brick piers, stone base
  [-2077.4, -3014.1, '10o28410650-1224-4-3f01000--'], // 1828 W Addison: red front door, wooden stairs
  [-2084.7, -3014, '2003a000421-020404-3f2--00--'], // 1830 W Addison: top floor set back, flower boxes, brick fence posts
  [-2092.8, -3015.9, '10j28410650-1224-c-3f02a00--'], // 1832 W Addison: steep white gable, two white doors, iron fence
  [-2099, -2965.2, '10j26410650-1204-4-3f4--01--'], // 1835 W Addison: arched ground floor windows and door, small dormer
  [-2114.5, -3017.8, '30d270105------5-4-3f0--00--'], // 1840 W Addison: iron fence, stone band between the floors
  [-2202.5, -2962.4, '10n27330650-1820-4-3f02-20--'], // 1909 W Addison: brown gabled porch, shingles in the gable, upper balcony
  [-2234.6, -3012.1, '20138000012-182104-3f0--00--'], // 1918 W Addison: heavy brick teeth under the cornice, stone bands
  [-2258.2, -3011.3, '20437000000-123004-3f0--00--'], // 1926 W Addison: flat pale porch roof on brick piers
  [-2254.5, -2960.9, '20128010021-182404-3f0--00--'], // 1927 W Addison: left half of a twin with one shared wide porch
  [-2263.3, -2961, '20128010012-122404-3f0--00--'], // 1929 W Addison: right half of a twin with one shared wide porch
  [-2277.9, -2961.2, '10y23410650-1220-4-3f01-00--'], // 1933 W Addison: white columned porch, iron fence
  [-2285.5, -2963, '10p17412650-1524-4-3f03000--', { gable: [5.4, 9.6, 91] }], // 1935 W Addison: red door, ornament in the porch gable, flared roof
  [-2293.3, -2961.3, '10j18411650-1820-4-3f02720--'], // 1939 W Addison: pale blue door, small gable over the porch, iron fence
  [-2307.7, -3009.6, '20135012030-050404-3f0--00--'], // 1940-1942 W Addison: recessed middle with stair windows, curved stepped parapets
  [-2316, -2959.3, '20528010012-182404-3f0--00--'], // 1945 W Addison: metal cornice, wide stone steps
  [-2333.8, -3001.5, '20631012012-151004-3f0--00--'], // 1946-1958 W Addison: long flat block with several bays and red base
  [-2323.5, -2962.2, '10o17415650-0-40-4-3f02-00--'], // 1949 W Addison: full porch with lattice below and white rails
  [-2346.1, -2958.8, '506--3---12202-10223f0--00-0'], // 1955 W Addison: orange brown cornice, dark band, long red awning
  [-2402.7, -2957, '200380000---022a05-1n2--00--', { high: 14.301 }], // 2009 W Addison: stone balcony over the entrance, stone quoins, stone base
  [-2410.4, -2959.7, '10n274106---18-4-4-1n0--00--'], // 2011 W Addison: two-storey bay with white corner boards
  [-2417.7, -2959, '10j284126---0510-5-1n0-220--', { high: 8.701 }], // 2013 W Addison: orange wooden door, black wooden stairs, gabled hood on brackets
  [-2424.9, -2958.8, '10n22415650-0--0-4-1n00-00--', { gable: [7, 9.5, 91] }], // 2015 W Addison: wide bay with its own roof
  [-2435.1, -2957.9, '10l223106---1850-4-1n0--00--'], // 2019 W Addison: brown shingled skirt between floors, upper balcony
  [-2541.6, -3011.7, '10p27410650-0220-4-3f22-00--'], // 2052 W Addison: orange wooden stairs, broad white gable
  [-2547.3, -2962.1, '501--0---70-05-002l3f0--00-5'], // 2055 W Addison: low storefront, long dark green awning, raised parapet ends
  [-2583.1, -3007.5, '20127311512-0--404-3f0--00--'], // 2100 W Addison: long painted side wall, stone dots near the top
  [-2629.1, -3010.5, '20028010000-122404-1n0--00--'], // 2116 W Addison: dark red wooden porch and stairs
  [-2638.3, -3010.3, '30d220100---1220-4-1n0--00--'], // 2118 W Addison: dark blue porch posts, hedge
  [-2740.8, -2952.3, '201220110------004-3f0--00--'], // 2153 W Addison
  [-2753, -2995.3, '5023-011521-15-002-3f4--00-4', { sells: 'cleaner' }], // 2154-2156 W Addison: rounded corner, long green awning over the ground floor
  [-2788.2, -2995.7, '20127002100-08-405-3f1--00--', { high: 8.801 }], // 2200 W Addison: end of a row, arched upper windows, pale base
  [-2821.1, -3005.3, '20022010030-122104-1n0--00--'], // 2212 W Addison: flat porch roof, pale stone bands
  [-2837.5, -2953.5, '20122012012-0--004-1n0--00--'], // 2219 W Addison: wide rows of white windows on both floors
  [-2847, -2951.8, '20025712330-280404-3fh-a00--'], // 2221 W Addison: white door and stair window in the recessed right part
  [-2856.1, -2943.3, '20027002370-22-414-3f0--00--'], // 2223-2225 W Addison: corner building, diamond stone in the parapet
  [-2883.9, -2949.1, '20112412550-0--004-3f03-00--'], // 2235 W Addison: clipped gable top, low wide house at the corner
  [-2894.1, -3004.6, '20026010012-183404-3f0--00--'], // 2236 W Addison: wide porch on brick piers with stone caps
  [-2892.8, -2950.2, '20127012030-2--404-3f0--00--'], // 2237 W Addison: small stone ornaments beside the upper windows
  [-2903.3, -3000.2, '20122010000----004-3f0--00--'], // 2238 W Addison
  [-2901.7, -2951.3, '204220-0030--83004-3f0--00--'], // 2241 W Addison
  [-2103.1, -3015.7, '10n27210650-3240-4-3f4--21--', { hip: [7, 12.2, 91] }], // 1836 W Addison St: square corner tower with pointed brown roof, wide porch
  [-2395.6, -3015.5, '20345001062-050c04-3f8--00--', { high: 13.301 }], // 2004 W Addison St 3W: grey metal top floor with dormers, pale stone ground floor
  [-2022.8, -2000.9, '10q25412650-0224-4-3800-00--'], // 1818 W Barry: white columned porch with flat curved top, white stair rails
  [-2030.6, -1999.3, '10u25412650-0220-4-3800-00--'], // 1820 W Barry: round window in the gable, white arched porch gable
  [-2038.3, -1999, '20524002050-280c04-3800-10--'], // 1822 W Barry: steep black-edged gable, brick chimney left, pale stone base, iron fence
  [-2045.7, -1998.1, '1102a410650-1204-c-3802-00--'], // 1824 W Barry: shingled skirt between floors, dark wooden stairs and landing
  [-2044.7, -1956.3, '10v26412650-0844-4-3800e20--'], // 1825 W Barry: classic pediment gable, tapered white porch posts, brown door
  [-2053.2, -1995.8, '10j19415650-0540-4-3802-00--', { gable: [5.1, 9, 92] }], // 1828 W Barry: gable window with slanted panes above, lattice under porch, white stairs
  [-2061, -1999.4, '10k12415650--220-4-380--20--', { gable: [5.1, 9.3, 91] }], // 1830 W Barry: yellow shingles in gable, small pediment over porch, wooden stairs
  [-2060, -1955.4, '10j16612650-0840-4-380--00--'], // 1831 W Barry: wide dormer, green porch posts, red stairs, white picket fence
  [-2067.5, -1954.7, '10j19415250-0840-4-3802-00--'], // 1833 W Barry: large arched gable window, dark red porch posts and stairs, white lattice
  [-2075.7, -2003, '20528000021-020504-382--10--'], // 1834 W Barry: wide stone band under brick parapet, stone band between floors, iron fence
  [-2075, -1954.3, '20129000021-020505-382--00--', { high: 9.101 }], // 1835 W Barry: stone balustrade panels in parapet, broad stone bands, brick fence posts
  [-2083.9, -1996.6, '10k1a411650-1220-4-380--22--', { hip: [5.3, 9, 92] }], // 1838 W Barry: hipped dormer in front, pediment porch, green stairs with white rails
  [-2082.5, -1949.7, '20029005000-080404-381--10--'], // 1839 W Barry: tall modern window frame of stone, high entry frame, iron fence
  [-2091.4, -1996.7, '20328002021-020505-381--10--', { high: 8.9 }], // 1840 W Barry: large framed window groups, stone bands, iron fence
  [-2090.5, -1952.6, '60n27410500-0820-4-382--00--'], // 1841 W Barry: white metal porch roof on thin posts, red stairs
  [-2099.1, -1995, '10t27410650-1204-4-3803a00--'], // 1842 W Barry: small iron balcony with white door above entrance, white corner boards
  [-2106.6, -2001.4, '20323001050-020404-3801-10--'], // 1844 W Barry: half-round window in gable, pale stone frames, iron fence
  [-2113, -1954.1, '20q264---50--82404-3800-20--'], // 1849 W Barry: dark roof edge, small white porch gable, wood door, iron fence
  [-2120.8, -1951.8, '10n2a402650-0824-4-3810-00--'], // 1851 W Barry: arched porch gable, green gutter, steep narrow stairs
  [-2131.4, -2003.1, '20026000021-1-0004-380--00--'], // 1852 W Barry: round bay of pale stone, terrace with iron rail
  [-2159.1, -1957.1, '10j21410600-3800-c-384--00--'], // 1901 W Barry: corner turret with pointed roof and scale shingles, long side front
  [-2167.7, -1952.6, '20029010021-182504-380--00--'], // 1903 W Barry: white porch roof on brick piers, stone bands, dark brick parapet band
  [-2175.2, -1996.7, '10o-2411650-0-40-4-380--00--'], // 1906 W Barry: octagonal vent in gable, deep shingled porch roof with white arches
  [-2175.1, -1952.5, '10q18411650-1800-4-3802d00--'], // 1907 W Barry: white panel in gable top, black door, grey stairs
  [-2183, -1995.3, '20027001021-080505-380-e00--', { high: 8.501 }], // 1908 W Barry: brown door in stone frame, stone bands, iron fence
  [-2182.4, -1949.7, '10q28412650-0240-4-3800-00--'], // 1909 W Barry: deep shingled porch roof, tapered white posts, stepped window group
  [-2190.2, -1999.5, '10n28410650-0850-4-3820-00--'], // 1910 W Barry: full white balcony over porch, arched windows below, chimney at left
  [-2190.4, -1952.2, '10p18412250-0840-4-3803020--'], // 1911 W Barry: red door, gable over stairs, half-round panel over gable window
  [-2197.9, -1996.2, '10y18415650-0224-4-3802000--', { gable: [5, 8.7, 92] }], // 1912 W Barry: red door, red iron rails, porch roof across front, round gable vent
  [-2197.2, -1949.9, '200260------020004-380--00--'], // 1913 W Barry: iron fence
  [-2205.6, -1995, '10o29410250-0850-4-3820-00--'], // 1916 W Barry: full white balcony over porch, round-headed windows, chimney at left
  [-2205.7, -1953.1, '10k274--6---0804-4-380--10--'], // 1917 W Barry: tall glazed entry, pale stairs with white rails, iron fence
  [-2213.1, -1994.8, '10j22505650----0-4-3800-00--', { gable: [7, 10.1, 92] }], // 1918 W Barry: dark gable, closed front porch with black windows
  [-2213.2, -1950.7, '10p18411650-0810-4-3802-00--'], // 1919 W Barry: flared upper gable field, small pointed door hood, small square window
  [-2220.7, -1996.2, '10t27412650-0240-4-3800-20--'], // 1920 W Barry: small gable over the stairs, white porch rail, grey shingles in gable
  [-2220.8, -1951.6, '10v2a4--6---0204-4-380--10--'], // 1921 W Barry: three tall windows with transoms, brown stairs, iron fence
  [-2228.4, -1951.3, '20016001050-180004-3801-00--', { gable: [5, 8.9, 92] }], // 1923 W Barry: brick gable parapet, copper roof on stone bay, glazed door
  [-2235.8, -1995.4, '10p22411550-0--0-4-3803-00--'], // 1926 W Barry: clipped gable, closed stucco stair tower with pointed window and stepped wall
  [-2236.1, -1951.4, '10m16411650-1820-4-3802-00--', { gable: [4.9, 8.8, 91] }], // 1927 W Barry: shingled roof over bay and porch, white lattice base
  [-2243.4, -1995.5, '20729012300-020405-380-000--', { high: 9.101 }], // 1928 W Barry: patches of grey stone, red door with oval glass, yellow brick stair piers
  [-2243.6, -1951.3, '20028000021-020404-382--00--'], // 1929 W Barry: tall grey shingled mansard without windows, stone frame at door, iron rails
  [-2251.3, -1952.4, '10t27412650-2240-4-3840-20--', { gable: [7, 10.2, 91] }], // 1931 W Barry: double white gables, tapered posts on stone piers, pediment over stairs
  [-2258.7, -1946.9, '205220--021-0--004-380--00--'], // 1933 W Barry
  [-2261.6, -1995.6, '10l26410650-1240-4-3841-20--'], // 1934 W Barry: wide low pediment over deep porch, wooden rails, iron fence
  [-2266.8, -1950.4, '10j29415650-0850-4-3800-00--'], // 1935 W Barry: white balcony over raised porch, turning white stairs
  [-2270.8, -1995.3, '10l27410650-1240-4-3841-00--'], // 1936 W Barry: white porch posts, green stairs, tall hedge, low hooped iron fence
  [-2274.1, -1950.9, '10k17411650-1510-4-3802-00--'], // 1939 W Barry: steep timber door gable, dark roof on bay, side dormer
  [-2280.5, -1995.4, '10o27410650-1250-4-3801-00--'], // 1940 W Barry: brown wooden balcony over full porch, lattice below, iron fence
  [-2281.8, -1950.7, '10y13411650-1800-4-3802a00--', { gable: [4.8, 8.8, 92] }], // 1941 W Barry: ornate white door cap, white bay with dark roof
  [-2290.5, -1994.8, '10n26410650-1240-4-3841-00--'], // 1942 W Barry: vines on porch rail, beside alley, iron fence
  [-2289.7, -1949.5, '10p26410650-1520-4-3800-00--'], // 1943 W Barry: metal awning-like porch roof, square gable vent, beside alley
  [-2311.8, -1957.7, '201320000---0--104-380--00--'], // 1955 W Barry: pale stone bands between the floors
  [-2397, -1993.8, '10p26402650-0840-4-3800-00--'], // 2012 W Barry: wide grey stairs with white rails, white porch posts, beside alley
  [-2405.5, -1992.8, '20222000070----004-380--00--'], // 2014 W Barry: open stone balustrade on roof, brick fence posts with iron fence
  [-2414.1, -1992.5, '60j264--550-0240-4-3800300--'], // 2018 W Barry: upright white seams, bright yellow door, broad pale stairs
  [-2422.6, -1992.2, '10j2a4--5----84c-4-380--20--'], // 2020 W Barry: small pediment over porch stairs, stone base, white stairs, iron fence
  [-2430.8, -1992.2, '10u25412650-0840-4-3800-00--'], // 2022 W Barry: deep dark porch, white stairs right, large spruce at left
  [-2439.7, -1995.8, '2042c000030-221c04-380--00--'], // 2024 W Barry: small dark gable over bay, patterned brick, stone base, iron fence
  [-2447.7, -1991.7, '10o27412250-0240-4-3800-20--', { gable: [7, 8.9, 92] }], // 2028 W Barry: small gable over porch stairs, lattice below, wide arched window
  [-2455.9, -1991.4, '10v29412250-0220-4-3800-00--'], // 2030 W Barry: large arched gable window, open timber porch gable, white stairs
  [-2464.5, -1995.4, '20029011021-080404-380--10--'], // 2034 W Barry: stone panels in tall parapet, french windows with iron rails below
  [-2472.8, -1996.5, '2002c0-10----84004-380--00--'], // 2036 W Barry: white porch rail and brown stairs, iron fence
  [-2481, -1992.7, '10l-7415650-0540-4-380--00--'], // 2038 W Barry: small wooden balcony before upper door, round side window, curved gable
  [-2489.7, -1993.8, '20129002021-080504-381--10--'], // 2042 W Barry: three pierced openings in parapet, stone bands, chimney left
  [-2498.2, -1990.8, '10j15411650-120c-4-3882-10--'], // 2044 W Barry: pale stone ground floor, black-roofed bow window, corner at alley
  [-2578.2, -1989.8, '10j15411650-0220-4-38h2-20--', { gable: [5.5, 9.8, 92] }], // 2106 W Barry: small old cottage, dark shutters, tiny gabled porch, wire fence
  [-2603.7, -1947.6, '10m12315650-0800-4-3802710--', { gable: [4.4, 8.7, 91] }], // 2115 W Barry: pale blue door, raw wood porch rail, wooden stairs along side
  [-2608.3, -1993.2, '30c39202500-0254-4-380--00--'], // 2116 W Barry: tall narrow modern front, recessed balconies with steel rails and flower boxes
  [-2611.3, -1942.4, '20026005021-020804-381-200--'], // 2117 W Barry: orange wood door under stone pediment, stone ground floor frame, stone balcony
  [-2615.8, -1992.6, '10r294--650-0824-4-3800-00--'], // 2118 W Barry: big white many-paned window, white stairs, iron fence
  [-2627.1, -1941.2, '10q27412650-2240-4-3840-00--'], // 2123 W Barry: double white gable, white porch on stone piers
  [-2634.5, -1941, '10o28412650-2240-4-3840-20--'], // 2125 W Barry: small pediment on porch roof, white posts on stone piers
  [-2639.1, -1988.1, '10n22412650-0210-4-3812-00--', { gable: [7.3, 10.7, 92] }], // 2126 W Barry: cream shingles in steep gable, open timber hood, thick hedge
  [-2646.8, -1988.8, '20129000250-020404-3820-00--'], // 2128 W Barry: arched upper windows, french window with iron rail, stone stairs
  [-2661.8, -1985.1, '10o1d402650-2214-4-3800-00--', { gable: [5.5, 9.1, 91] }], // 2132 W Barry: high white stairs, bay window under small roof, cone shrubs
  [-2662.1, -1946.3, '10t26410650-1825-c-3803-20--'], // 2135 W Barry: white pedimented double-door entry, white bands on wide bay
  [-2669.6, -1992.9, '20625011050-020404-3810-10--'], // 2136 W Barry: plain modern tan front, recessed door above high stairs, iron fence
  [-2670.3, -1942.7, '10r254--5---0810-4-380--00--'], // 2137 W Barry: white stair rails
  [-2677.7, -1937.6, '10m164--650-0840-4-3801-00--'], // 2139 W Barry: dark shingled gable, white picket rail, narrow old cottage
  [-2684.8, -1985.6, '10o1a411650-0804-4-3801-00--', { gable: [5.4, 8.6, 93] }], // 2140 W Barry: three arched windows below, side dormer with round window, white stairs
  [-2692.3, -1987.2, '20514042050-0--504-380--00--'], // 2142 W Barry: bungalow with orange roof, long window band, small stone ornaments
  [-2685.1, -1942, '60q22602500-2800-4-380--00--'], // 2143 W Barry: dark metal box before red brick, tall glass grid, glazed door
  [-2699.6, -1991.3, '10k27411650-2240-4-3840-20--'], // 2144 W Barry: small gable over upper bay, orange porch roof, white posts
  [-2692.9, -1940.6, '10v27412650-0840-4-3810e00--'], // 2145 W Barry: tapered white porch posts on stone, brown door, metal flue left
  [-2713.8, -1989, '10r29410650-050c-4-3820-00--'], // 2148-2150 W Barry: wide dark front, tall white window rows, stone base, iron fence
  [-2819.7, -1944.3, '206-21---50-0--004-380--00--'], // 2219 W Barry: low bungalow with wide brown roof
  [-2826.3, -1987.4, '10v18412650-0224-4-3803-00--', { gable: [5, 9.1, 91] }], // 2220 W Barry: steep flared porch gable, white stairs, iron fence
  [-2829, -1944.7, '10s26412650-0820-c-3812020--'], // 2223 W Barry: scale shingles in gable, two dark red doors, gabled porch
  [-2836.8, -1944, '20012012050-0--004-380--00--', { hip: [4.3, 6.8, 92] }], // 2225 W Barry: bungalow with orange roof
  [-2841.5, -1988.7, '10j254--650-0844-4-3800-00--'], // 2226 W Barry: white porch with flower boxes, grey shingled porch roof, white stairs right
  [-2849.1, -1985.2, '10j29410650-1820-4-3800-20--'], // 2228 W Barry: brown wooden stairs, small gable over the porch
  [-2856.6, -1986, '20b26400012-182004-380--20--'], // 2230 W Barry: painted brick with black windows, small porch pediment, iron fence
  [-2864.1, -1986, '20u18415550-020404-3802210--'], // 2234 W Barry: painted deep blue, orange wooden double door with transom, iron fence
  [-2872.1, -1984.5, '10k18311650-2224-4-3802-20--'], // 2236 W Barry: gabled porch, small boxed bay window, tiny side window, iron fence
  [-2883.5, -1946.4, '20025012300-050404-380--00--', { round: true }], // 2237 W Barry: long corner building, side wall of yellow brick
  [-2879.4, -1985.4, '10p17415650-0244-4-3802-00--', { gable: [4.9, 9.2, 91] }], // 2238 W Barry: porch roof across whole front, recessed entry, iron fence
  [-2887.3, -1983.8, '10o19415650-0824-4-3802-00--'], // 2240 W Barry: faint lilac boards, dark roof on corner porch, white slatted rails
  [-2895.3, -1983.6, '10w18412650-0800-c-3801a00--'], // 2244 W Barry: pale mint boards, white double door with transom, stone stairs, beside alley
  [-2068.1, -2002.7, '20329000021-020404-380--00--'], // 1832 W Barry Ave: pale stone cornice and window frames, iron fence
  [-2252.2, -1998.3, '10j25505650-2220-4-3800-00--', { gable: [7, 9.5, 91] }], // 1930 W Barry Ave: black two-storey window bay, black panel around the small window
  [-2586, -1994.2, '10o-3415650-0800-4-380--00--', { gable: [5.9, 9.5, 91] }], // 2108 W Barry Ave: row of five small square windows in the gable
  [-2618.9, -1941.5, '10j22505550-2220-4-3800300--', { gable: [7.7, 11.6, 91] }], // 2119 W Barry Ave: black window bay with rust red panel, yellow door
  [-2624.1, -1993.6, '20122610450-0--004-3822-00--', { gable: [7, 9.5, 91] }], // 2120 W Barry Ave: white boards in the gable over brick, iron fence
  [-2653.8, -1991.4, '20628100500-080004-380--10--'], // 2130 W Barry Ave: ivy column at the left corner, iron fence
  [-2129.6, -1949.4, '10v224--650--5-0-4-3g02-00--', { gable: [6.9, 9.5, 91] }], // 1853 W Barry Ave 1: white picket fence, vine-covered right side
  [-2133.1, -2202.1, '5014-105062-38-002-3g4--00--'], // 1846 W Belmont: grey metal corner turret with pointed roof, recessed balconies, dormers
  [-2166.3, -2154.5, '5002-002030-0--002-3g0--000-', { sells: 'hair' }], // 1901-1903 W Belmont: red shop front
  [-2328.8, -2145.7, '5053-011070-0--112-1v0--00--'], // 1955 W Belmont: small stone diamonds in parapet, grey band over shopfront
  [-2337.5, -2156.2, '505--011530-0--002-1v0--00-0'], // 1957 W Belmont: red awning, side wall painted red
  [-2783, -2187.3, '10l224106---1260-4-1r0--00--'], // 2206 W Belmont: shingled skirt roof between floors, iron fence
  [-2352.5, -3504.6, '20037011021-0--504-3f0--00--', { round: true }], // 1938-1940 W Berenice: narrow three-storey end, stone bands, iron fence
  [-2215.8, -3314.5, '20122000070-080004-1u2--10--'], // 1910 W Bradley Place: small stone inlays, brick porch pier with flower bowl
  [-2253.2, -3312.3, '202370100121122505-1u0--00--', { high: 11.901 }], // 1922 W Bradley Place: green cornice, pale stone bands across bay, brown porch roof
  [-2290.1, -3314.6, '10k-3410650-0540-4-1u2--00--', { gable: [5.9, 8.1, 91] }], // 1934 W Bradley Place: white porch with lattice base, white stairs left
  [-2298.4, -3310, '10u12410650-1220-4-1u0--20--', { gable: [4.7, 9.4, 91] }], // 1936 W Bradley Place: overhanging gable, white corner boards, pedimented porch, chimney right
  [-2390.2, -3264.1, '10q28411650-3524-4-3f4--01--', { hip: [7, 8.3, 91] }], // 2001 W Bradley Place: corner turret with cone roof, dormer, white porch and stairs
  [-2399.8, -3265.6, '20117412650-280404-3f03-10--'], // 2005 W Bradley Place: three-part gable window with arched middle, deep porch
  [-2551.6, -3307.3, '10q27410650-1540-4-3f4--20--'], // 2054 W Bradley Place: small front gable with timber, wide porch with pediment
  [-2560.9, -3309.9, '20227412550-08-404-3f1--00--'], // 2056 W Bradley Place: plain post-war block, wide picture windows, low roof
  [-2557.3, -3263.5, '60r25412550-0548-4-3f01-00--', { gable: [7, 11, 91] }], // 2057 W Bradley Place: white timber framing on dark walls, thick white porch posts, stone base
  [-2601.1, -3308, '20329010012-122004-3f0--00--'], // 2104 W Bradley Place: broad porch at left, pale stone stairs, splayed stone lintels
  [-2602.7, -3263.3, '20b22405-50-0--004-3f00-00--', { gable: [7.3, 11, 92] }], // 2107 W Bradley Place: tall modern gable of pale brick, slate-like roof at left
  [-2747.8, -3260.3, '10n2a4--650--840-4-3f01-00--'], // 2153 W Bradley Place: high pale stairs with white rails
  [-2753.3, -3303.5, '10j27410650--850-4-3f02-00--'], // 2154 W Bradley Place: open porch on both floors, white stairs
  [-2171.7, -3568.9, '10j284--650--240-4-3e0--00--'], // 1855 W Byron: white porch with white stairs
  [-2179.8, -3575.6, '10o21412650-0820-4-3e10000--', { gable: [7, 8.9, 92] }], // 1857 W Byron: tan brick ground floor, wide dark red door under curved porch roof
  [-2188.7, -3569.1, '20029011050-080c04-3e10-10--'], // 1901 W Byron: three joined arched windows below, rough stone base, brick gable parapet
  [-2200.7, -3573, '20327000021-254004-3e4--00--'], // 1905 W Byron: curved stone balcony with balusters on white columns, tan brick strips
  [-2213.5, -3613.2, '20035011040-050404-3e0--90--'], // 1906-1908 W Byron: stone framed stair windows over arched stone entry, glass block basement
  [-2223.5, -3613.4, '20017002050-080404-3e01-10--', { gable: [5.9, 10, 91] }], // 1912 W Byron: steep brick gable, stone framed glass, brick posts with iron fence
  [-2238.5, -3615.4, '10o28410650-1224-4-3e02-00--'], // 1916 W Byron: blue trim, ornate red shell over gable window, brick garden wall
  [-2353.4, -3577.9, '20737050012018-504-3f0--00--', { round: true }], // 1951-1953 W Byron: bright yellow brick, pale bands, dark cornice
  [-2554, -3571.3, '20137050012-155c04-3f0--00--', { round: true }], // 2053-2055 W Byron: recessed balconies in the middle, white cornice, stone base
  [-2606.6, -3604.4, '20539010021-182c04-3f0--00--', { round: true }], // 2102-2104 W Byron: plain wide corner block, stone base, white porch columns
  [-2609.5, -3573.2, '20637000012-0--604-3f2--00--', { round: true }], // 2103-2105 W Byron: pale brick corner quoins, dark brick base, small middle windows, stone crest
  [-2855.6, -3570.8, '20227012030-0--404-3f0--00--'], // 2217-2219 W Byron: castle-like parapet with stone caps, dark brick base, arched basement windows
  [-1999.4, -2764.3, '20112305500-080004-3f0--10--'], // 1801 W Cornelia: long low former workshop, slightly peaked parapet
  [-2054.4, -2806.6, '20226010062-120004-3f0--00--'], // 1820 W Cornelia: brown shingled roof with tower cap over bay, row house end by viaduct
  [-2066.9, -2808.5, '20027010062-120405-3f0--00--', { high: 8.301 }], // 1824 W Cornelia: dark shingled roof with cap over bay, narrow window beside door
  [-2072.1, -2764.3, '10n1a412650-0844-4-3f03-00--', { gable: [5.8, 9.2, 91] }], // 1827 W Cornelia: flared gable, thin porch posts, white high stairs
  [-2079.6, -2764.9, '10y1a411650-2804-4-3f02a00--'], // 1829 W Cornelia: white door with transom, high white stairs, wide side dormers
  [-2095, -2805, '20027010062-150405-3f0-a00--', { high: 10.201 }], // 1834 W Cornelia: shingled mansard with white dormers, white glazed door, row house
  [-2101, -2805.9, '20127400062-182004-3f0--00--'], // 1836 W Cornelia: grey slate roof with cap over bay, white porch columns, red steps
  [-2301.2, -1389.9, '20036700350-120004-1o01-10--'], // 1966 W Diversey Parkway: narrow brick house with peaked parapet
  [-2308.4, -1396.3, '60p--5--500-05-0-2-1o0--00-d'], // 1970 W Diversey Parkway: tiny low shop, black awning, weathered wood boards above
  [-2138.8, -2908.9, '200220100---182004-3g4--00--'], // 1846 W Eddy
  [-2151.8, -2908.6, '20022010000-0--004-3g0--00--'], // 1850 W Eddy: long side front on corner, small upper windows, wooden fence
  [-2120.6, -2050.7, '201220--050-0--004-3g0--01--'], // 1851 W Fletcher: two round dormer arches at the eave, tall windows below, chimney right
  [-2133.1, -2057.6, '10p27410650-2801-4-3gg2010--', { gable: [7.4, 11.2, 91] }], // 1853 W Fletcher: red door, wide front bay, white bands, side dormer
  [-2161.4, -2052.5, '10p2a411650-0854-4-3g01-00--'], // 1901 W Fletcher: arched gable window, wide white balconies, white stairs right
  [-2176.2, -2094, '10v22410650-0-40-4-3g2--01--', { hip: [6.4, 7.7, 92] }], // 1904 W Fletcher: dormer on the roof
  [-2150, -1593.4, '10n21410650-3508-4-3gc1000--', { gable: [7, 10.3, 92] }], // 1900 W George: tan stone ground floor, red door, corner turret with pointed roof
  [-2149.3, -1553.9, '10o22410650-3200-4-3g42-00--'], // 1901 W George: corner turret with brown pointed roof, corner entrance
  [-2158.5, -1590.1, '10k-2410550-0--0-4-3g2--00--', { gable: [5.4, 9.7, 91] }], // 1904 W George
  [-2094.7, -3418.4, '201263000122121004-3g0-f20--'], // 1830 W Grace: white dentils under the cornice, small red roof over wooden door
  [-2106.1, -3418.5, '200350100---122404-3g0--20--'], // 1832 W Grace: white columned porch with pediment, flower garden behind iron fence
  [-2115.9, -3418.6, '10v2a412650-02-0-4-3g10-00--'], // 1836 W Grace: skirt roof between floors, white stairs, flower box
  [-2143.3, -3415.5, '20635011012-180c04-3g8--10--'], // 1844 W Grace: round stone arch over the door, stone ground floor
  [-2598.3, -3409.3, '20725030550-0-4004-3f2--01--', { round: true, hip: [7.1, 10.7, 91] }], // 2100 W Grace: broad porch with balcony and iron rail on top, wide dormer
  [-2604.8, -3359.5, '30d27000021-3824-4-3f0--00--'], // 2105 W Grace: pointed turret roof over the bay
  [-2609.9, -3413.4, '20722310550-053004-172--40--', { hip: [6.9, 8.2, 92] }], // 2106 W Grace: balcony with balusters over the porch, ivy on the side
  [-2628.2, -3410.4, '20028000012-082404-172--00--'], // 2112 W Grace: porch with thick columns, long pale brick side wall
  [-2646.1, -3410, '20127000012-182504-170--00--'], // 2118 W Grace: white round porch columns, pale stone bands
  [-2650.6, -3360.3, '204220100---0-6004-3f2--00-a'], // 2121 W Grace: white awning
  [-2658.5, -3359, '30d274100---1824-4-3f0--00--'], // 2123 W Grace: white wooden porch with slender columns
  [-2673.6, -3359.7, '20027000012-182404-3f0--80--'], // 2129 W Grace: dark porch roof on white columns, black stairs, glass blocks
  [-2682.1, -3359.3, '10j26410650-1824-4-3f0--01--'], // 2131 W Grace: dormer with its own hip roof, grey stairs
  [-2691.4, -3359.7, '10n26410650-1824-4-3f01-20--'], // 2133 W Grace: half-round window in gable, pediment over porch, tan wooden stairs
  [-2700.2, -3355.5, '10q26410650-1820-4-3f02-00--'], // 2137 W Grace: porch with peaked roof and white columns, iron fence
  [-2707.8, -3407.1, '20027000050-080404-3f2--00--'], // 2138 W Grace: ornate stone window frames, flower boxes, low pediment parapet
  [-2717, -3405.9, '10s28410650-1224-4-3f02-00--'], // 2142 W Grace: shingles in the gable, recessed upper porch beside the bay
  [-2718.2, -3360, '10j2c410650-1854-4-3f0--01--', { hip: [8.5, 12, 91] }], // 2143 W Grace: two storey porch with gable and arched window, white rails
  [-2726.2, -3406.8, '20525312300-02-424-3f1--80--'], // 2144 W Grace: glass block basement windows, sunken entrance at the left
  [-2734.3, -3404, '10l29410650-1224-4-3f01-20--'], // 2146 W Grace: large half-round window in gable, pediment porch, recessed upper balcony
  [-2743.6, -3410.6, '20027720021-123004-3f0--00--'], // 2148 W Grace: wide porch with wooden stair rails
  [-2736.4, -3357, '20026000250-020504-3f20-10--'], // 2149 W Grace: arched upper windows, pale stone bands
  [-2752.5, -3405, '10o28410650-1214-4-3f02-20--'], // 2152 W Grace: gambrel shaped gable, small pointed roof over the door
  [-2755.1, -3359.7, '20a25501550-024004-3f10-00--', { gable: [7, 11.1, 92] }], // 2153-2155 W Grace: right half projects under its gable, dark porch across the front
  [-2806.4, -3395.6, '20121310050-080004-3f2--10--'], // 2204-2210 W Grace: raised parapet with round ornament, wide picture window below
  [-3105.5, -3390.6, '20622130330-0--004-3f0--00--'], // 2334-2336 W Grace: crenellated parapet, corner building with bays along the side
  [-3104.6, -3362.8, '20122010000-0--004-3f0--00--'], // 2335-2337 W Grace
  [-2549.4, -3359.5, '20422512550-02-004-3f11-00--', { gable: [6.7, 9.5, 91] }], // 2053 W Grace St: white dormer at the left, black lower front, unfinished
  [-2709.1, -3357.6, '10q2a410650-1824-4-3f03-00--', { gable: [7.2, 9.5, 91] }], // 2139 W Grace St: white porch gable, recessed upper balcony, wide steps
  [-2727.3, -3356.6, '20b26400350-082404-3f00-00--', { gable: [7.2, 9.5, 91] }], // 2147 W Grace St: steep gable, black metal porch roof, iron fence
  [-2135.3, -2512.9, '200220-1200-0--000-3g0--00--', { round: true }], // 1844-1848 W Henderson: round arches over the upper windows
  [-2967.9, -3745.4, '500--705530-0--002-360--00-d'], // 2257 W Irving Park Rd 301: tall narrow windows at the left, black awning
  [-2280.3, -3768, '20037010012-182504-360--00--'], // 1929 W Irving Park Road: broad flat porch roof, pale stone bands
  [-2530.8, -3762.8, '10z29410650-1824-4-3f02-20--'], // 2045 W Irving Park Road: recessed upper balcony, pediment porch, long grey stairs
  [-2539.7, -3761.2, '30d2c010021-1824-4-3f0--00--'], // 2047 W Irving Park Road: porch on white ornamental iron posts, white iron stair rails
  [-2702.8, -3761.3, '501--002100-0--002-3f0--00--'], // 2139 W Irving Park Road: large arched shop windows between brick piers
  [-2732.7, -3762.1, '505--011330-0--802-368--00--'], // 2145-2147 W Irving Park Road: pale stone ground floor under dark brick
  [-2742.2, -3761.8, '500--705530-05-002-360--00-1'], // 2149 W Irving Park Road: pale square tiles along the stepped parapet, dark red awning
  [-2750.6, -3762.9, '500--7055---0--002-360--00-1'], // 2151 W Irving Park Road: pale square tiles in the parapet, dark red awning
  [-2759, -3761.2, '504--012521-0--002-360--00--'], // 2153-2155 W Irving Park Road: strip of green roof tiles along the top
  [-2768.6, -3761.7, '5042-010570-32-002-364--00--'], // 2157-2159 W Irving Park Road: rounded corner turret, stone balls on parapet, stone shopfront
  [-2844.5, -3743.2, '40025010021-080404-362--10--', { is: 'other' }], // 2215 W Irving Park Road: pale stone entrance part with narrow slit windows
  [-2083.2, -3671.8, '20522310-00-0-4004-0r0--00--'], // 1825 W Larchmont: white porch posts
  [-2151.2, -3673.5, '10t28400650-0240-4-3e20-20--'], // 1847 W Larchmont: two small front gables, broad porch, stone stairs
  [-2163.5, -3715.5, '10n26410650-1840-4-3e40-20--'], // 1850 W Larchmont: small gable over the stairs, white porch rail
  [-2166.8, -3670.8, '10k18401650-1224-4-3e02-00--', { gable: [5.7, 10, 91] }], // 1851 W Larchmont: steep gable, red roof, curved roof over porch and bay
  [-2195.3, -3722.4, '2002750051201--404-3e0--00--'], // 1900 W Larchmont: long front with dark cornice, low white annex at right
  [-2193.9, -3670.9, '10o27410650-1824-4-3e0--01--', { hip: [8.4, 12.5, 92] }], // 1901 W Larchmont: gabled dormer, red brick basement
  [-2202.1, -3668.5, '10p264--550-0840-4-3e00-00--'], // 1903 W Larchmont: white porch rail and stairs
  [-2203, -3715.4, '10j28410650-1840-4-3ek0-00--'], // 1904 W Larchmont: second gable over the bay, french window with iron balcony
  [-2210.7, -3715.6, '10o18401650-0220-4-3e02-20--', { gable: [5.3, 8.6, 91] }], // 1906 W Larchmont: small front gable on a long side roof, white stairs
  [-2125, -2300.3, '10j23400650-1220-4-3g02-20--'], // 1842 W Melrose: small pediment porch, twin window in the gable
  [-2132.3, -2303.3, '20023000221-020104-3g2--10--'], // 1844 W Melrose: alternating brick and pale stone bands, openings in the parapet
  [-2139.8, -2303, '10j2c411650-2824-4-3g02-20--'], // 1846 W Melrose: high white stairs, small roofed porch, brick base
  [-2138.8, -2257.4, '10j21111650-3200-4-3g41a00--'], // 1847 W Melrose: white doors, corner turret, yellow ground floor, arched attic window
  [-2181.5, -2257.2, '10j1d405650-0524-4-3g01-20--', { gable: [5.9, 10, 92] }], // 1907 W Melrose: small peaked entry roof, long wooden stairs, brick chimney
  [-2158.2, -1896.6, '10u22412650-0240-4-3g12-00--'], // 1900 W Nelson: white porch, white picket fence
  [-2172.8, -1851.1, '10o22410650-18-0-4-3g0--00--'], // 1907 W Nelson
  [-2156.9, -1847.2, '60q27501550-2204-4-3g00-10--', { gable: [7.4, 9.5, 91] }], // 1901 W Nelson St: tan brick behind a dark projecting front
  [-2152.4, -1695.8, '20021702000-020004-3g1-a10--'], // 1900 W Oakdale: former shopfront closed with pale boards, white door
  [-2161.5, -1696, '20022711500-022004-3g1--00--'], // 1904 W Oakdale: small peaked wooden porch, right half projects slightly
  [-2169.3, -1696.1, '20q22002050-080004-3g00-10--'], // 1906 W Oakdale: small vent in the gable, arched entrance
  [-2063.9, -3083.7, '20027732370-0--404-3f0--00--'], // 1809 W Patterson: patterned brick cornice, alley at the right
  [-2075.5, -3066.6, '205290100---181404-3f0--00--'], // 1817 W Patterson: black iron fence, stairs with pale rails
  [-2084.2, -3067.2, '204270100---186404-3f0--00--'], // 1819 W Patterson: ribbed metal awning, red wooden stairs
  [-2092.1, -3067, '20027000012-182404-3f0--80--'], // 1821 W Patterson: green wooden porch and stairs, glass block basement windows
  [-2097.9, -3120, '60j21401500-0500-4-3f0--10--'], // 1822 W Patterson: modern, floating white box beside dark part with slanted roof
  [-2099.7, -3070.8, '10o17410650-1824-4-3f01-20--'], // 1825 W Patterson: small peaked porch, grey stairs
  [-2110.1, -3119.3, '30e37010021-1224-4-3f0--00--'], // 1826 W Patterson: rough stone, yellow wooden porch and cornice
  [-2106.6, -3066.4, '20n27500030-182404-3fg--00--'], // 1827 W Patterson: curved battlements above a black cornice
  [-2115.3, -3072.3, '20125312330-080404-3fh--00--'], // 1829 W Patterson: stepped parapet, entrance part set back
  [-2116.8, -3109.9, '20035012021-281404-3fh--20--'], // 1830 W Patterson: recessed darker stair part, small white hood over the door
  [-2123.2, -3068.9, '20138010012-182504-3f0--00--'], // 1833 W Patterson: pale bands between floors, small white-posted porch
  [-2132.7, -3110.5, '10k26400650-0240-4-3f21-20--'], // 1834 W Patterson: shingles in the gable, white porch with pediment and lattice
  [-2132.4, -3066.6, '20127010550-2--404-3f0--00--'], // 1835 W Patterson: middle bay faced with tan stone, low pediment
  [-2140.2, -3109.9, '10j28500550-2824-4-3f00-00--'], // 1836 W Patterson: double black-edged gable, small peaked porch
  [-2151, -3058.7, '40041000330-02-004-3f0--00--', { round: true }], // 1837-1843 W Patterson: tall strip of stone-framed stair windows, battlements at left
  [-2203.5, -3113.9, '20127010012-123504-3f0--00--'], // 1906 W Patterson: wide brick porch, pale stone bands
  [-2202.7, -3068.6, '20029001550-220404-3f0--10--'], // 1907 W Patterson: tall black windows with stone frames, flat broad eaves
  [-2212.2, -3116, '30d28010021-1224-c-3f0--00--'], // 1910 W Patterson: shingled porch roof, dark red stairs
  [-2211.7, -3069.8, '10m27410650-1840-4-3f41-00--', { gable: [7, 10.7, 92] }], // 1911 W Patterson: porch across the front with white rails
  [-2221, -3112.9, '20028000012-123404-3f0--00--'], // 1912 W Patterson: dark green porch, brick stair walls
  [-2220.3, -3066.2, '20028010012-182404-3f0--00--'], // 1913 W Patterson: yellow painted cornice, porch with pale columns, lattice
  [-2230.5, -3118.3, '20028010012-123404-3f0--00--'], // 1916 W Patterson: brick porch with white roof edge, grey stairs
  [-2239.7, -3109.9, '10m27410650-0240-4-3fg1-00--', { gable: [7, 10.4, 91] }], // 1918 W Patterson: screened porch, side gable at left
  [-2238.9, -3067.6, '20226000012-181404-3f0--00--'], // 1919 W Patterson: flat dark hood over the door
  [-2249, -3109, '10s27410650-2240-4-3f43-20--'], // 1922 W Patterson: round ornament in the gable, porch with small pediment, white rails
  [-2247.6, -3069.4, '10m27411650-0840-4-3f11-00--', { gable: [7, 10.3, 91] }], // 1923 W Patterson: white shingled gable, white porch
  [-2258.1, -3110, '20629001550-221505-3f0--00--', { high: 9.901 }], // 1924 W Patterson: brick and stone bands, tall black french windows below
  [-2257.1, -3066.3, '10n25411650-1800-4-3f41d00--'], // 1925 W Patterson: closed front porch with picture window, black door
  [-2265.3, -3067.7, '10l17410650-1214-4-3f01-00--'], // 1927 W Patterson: narrow evergreen beside the stairs, iron fence
  [-2267.6, -3109.4, '10v28410650-1840-4-3fk0-00--'], // 1928 W Patterson: glazed bay with its own gable, white porch, peaked roof over stairs
  [-2275.3, -3065.2, '10q26410650-1840-4-3f4--21--', { hip: [7.7, 11.9, 92] }], // 1929 W Patterson: dormer, white porch with pediment over the stairs
  [-2276.1, -3107.1, '10o17400650-1540-4-3f03-00--', { gable: [5, 9.6, 91] }], // 1930 W Patterson: bay in the gable, dark blue roof edge and stairs
  [-2293.7, -3108.6, '10o17415450-0840-4-3f02-00--'], // 1936 W Patterson: shingles in gable peak, white porch with lattice
  [-2293.7, -3067, '10q28412650-222c-4-3f00-00--', { gable: [7.4, 10.1, 92] }], // 1937 W Patterson: light grey boards on the projecting part, stone base, wooden porch gable
  [-2312.6, -3059.7, '10m28410650-1804-4-3f02010--'], // 1943 W Patterson: skirt roof between floors, red door, brown wooden stairs
  [-2124.5, -3115.7, '10o2a502650-0824-4-3fh0-00--', { gable: [7.3, 9.1, 91] }], // 1832 W Patterson Ave: white panels below, small window over the upper group
  [-2229.6, -3063.8, '60j26502550-022c-4-3f10-00--', { gable: [7.2, 9.5, 91] }], // 1917 W Patterson Ave: steep gable at right, black metal porch roof, stone base
  [-2285.3, -3112.3, '20826502350-022404-3f10-00--', { gable: [7.2, 9.5, 91] }], // 1934 W Patterson Ave: mottled pale brick, steep gable at right, metal porch roof
  [-1871.2, -2411.9, '20328005021-020404-380--10--'], // 1736 W School: heavy pale stone frames round the windows, iron fence on brick posts
  [-1889.8, -3182.6, '20137010021-0--504-3f2--80--', { round: true }], // 1735-1737 W Waveland: pale bands, open porches at the right corner, glass block basement
  [-1934.3, -3177.3, '10k18412650--214-4-3d02-00--', { gable: [5.4, 9.2, 91] }], // 1751 W Waveland: white stairs
  [-2105.7, -3210.9, '20611001550-050004-3f0--00--'], // 1830-1836 W Waveland: windowless utility building, low tiled roof, three vents, stone door frame
  [-2121.6, -3215.3, '20611001550-050004-3f0--00--'], // 1838 W Waveland: windowless utility building, low tiled roof, three vents, stone door frame
  [-2118.9, -3168.5, '10k27410650-0840-4-3f2-001--', { hip: [7, 10.3, 93] }], // 1839 W Waveland: gabled dormer, red door, black porch rails
  [-2132.6, -3212.1, '20135031321-050404-3f0--00--', { round: true }], // 1842-1844 W Waveland: round stone arch over the top stair window
  [-2129.5, -3168.3, '10n27211650-0840-4-3f11-00--'], // 1843 W Waveland: arched window group in the gable, brown porch stairs
  [-2152.3, -3207, '20037012350-0--404-3g0--00--', { round: true }], // 1848-1850 W Waveland: small square windows at right, ornate raised parapet centre
  [-2151.6, -3169.8, '20032712500-1--004-3f4--00--', { round: true }], // 1849-1851 W Waveland: long front with small square windows
  [-2194.6, -3162.8, '20727110330-180004-3fg--10--'], // 1905 W Waveland: battlements, entrance part set back at right
  [-2204.8, -3211.5, '30d29010021-1224-4-3f0--00--'], // 1906 W Waveland: rough stone, stone porch with balustrade on top
  [-2203.7, -3162.5, '20427311330-180404-3fh--10--'], // 1907 W Waveland: battlements, entrance part set back at right
  [-2214.3, -3214.9, '10p27410650-1220-4-3fg--01--', { hip: [7, 11, 91] }], // 1910 W Waveland: green stairs, small dormer
  [-2212.6, -3164.5, '30d27010070-3824-4-3f0--20--'], // 1911 W Waveland: pointed turret roof over bay, stone porch with balustrade
  [-2223.6, -3214.1, '10j27400650-1220-4-3f0--00--'], // 1912 W Waveland: grey stairs, white boards with wide laps
  [-2222.7, -3168.6, '10j27410650-0840-4-3f2--21--', { hip: [7, 8.9, 91] }], // 1913 W Waveland: dormer, dark shutters, ornament in porch pediment, green stairs
  [-2232.8, -3212.4, '10v27410650-3540-4-3f4--20--'], // 1916 W Waveland: pointed turret roof over the bay, porch across the front
  [-2231.7, -3166.8, '10k28410650-1840-4-3f4--00--'], // 1917 W Waveland: very steep narrow front gable, blue-grey stairs
  [-2241.7, -3218.8, '20128040012-123804-3f0--00--'], // 1918 W Waveland: broad porch on pale stone base
  [-2240.1, -3167.8, '20625112330-180404-3fh--00--'], // 1919 W Waveland: battlements, patterned brick, entrance part set back
  [-2251.1, -3209.4, '10p26410650-1540-4-3f4--01--'], // 1922 W Waveland: dormer with hip roof, white porch and stairs
  [-2249, -3166.4, '30d28010070-3824-4-3fg--20--'], // 1923 W Waveland: pointed turret roof with finial, stone porch with balustrade
  [-2260, -3212, '10j24502550-2214-4-3f00-00--'], // 1924 W Waveland: two black-edged gables, metal hood, dark brick base
  [-2258.5, -3159.6, '20021002330-180014-3fh--10--'], // 1925 W Waveland: battlements, stone diamonds and shield, entrance part set back
  [-2269.1, -3211.7, '20b29500550-021404-3f2--00--'], // 1928 W Waveland: narrow steep gable with oval window at left, slate roof
  [-2267.9, -3160.5, '30e28000021-1824-4-3f0--40--'], // 1929 W Waveland: stone balcony over the porch, stone stair walls
  [-2278.3, -3206.5, '10s26412650-1540-4-3f4--01--'], // 1930 W Waveland: white ornamental iron porch posts, pink stairs, dormer
  [-2276.9, -3165.2, '30d27400021-1840-4-3f4--00--'], // 1931 W Waveland: balustrade in the parapet, curved white porch with lattice
  [-2286.2, -3166, '20027001050-022004-3fh0-00--'], // 1933-1935 W Waveland: two overlapping gables, black trim, brick chimney at right
  [-2287.2, -3216.6, '20726000012-122404-3f0--00--'], // 1934 W Waveland: black porch, dentils of brick under the cornice
  [-2297.2, -3208.7, '10q29410650-0824-4-3f00-20--'], // 1936 W Waveland: white panelled bay below, small gable porch
  [-2296.1, -3164.5, '10k27410650-3524-4-3f0--01--', { hip: [7.2, 11.1, 92] }], // 1937 W Waveland: pointed corner turret, small dormer, wide white stairs
  [-2305.6, -3218.3, '20428000012-123c04-3f0--00--'], // 1938 W Waveland: dark porch on brick piers, stone base
  [-2305.1, -3159.7, '10n28410650-1824-4-3f03-00--', { gable: [7.8, 11.9, 91] }], // 1939 W Waveland: recessed upper balcony, carved ornament in porch gable
  [-2315.5, -3210.6, '2002a000012-12240c-3f0--00--'], // 1942 W Waveland: peaked porch roof, open wooden stairs
  [-2314.4, -3159.5, '10k28710650-1821-4-3f02-00--'], // 1943 W Waveland: dark red shingle bands between floors, recessed upper balcony
  [-2428.5, -3215.2, '30d27010030-1824-4-3f0--00--'], // 2014 W Waveland: castle-like battlements over the bay, wooden stair rails
  [-2427.6, -3164.7, '10o29410650-1824-4-3f01-00--'], // 2015 W Waveland: corner beside an alley, lattice under the porch
  [-2438.3, -3215.5, '30d27000030-1224-4-3f0--80--'], // 2018 W Waveland: castle-like battlements over the bay, glass block basement
  [-2435, -3164.6, '20113011050-020404-3f0--00--', { gable: [5.7, 9.7, 91] }], // 2019 W Waveland: scattered pale stones in brick, white shutters, black bay roof
  [-2446.5, -3209.7, '30d28010030-1224-4-3f0--00--'], // 2020 W Waveland: castle-like battlements, porch with white round columns
  [-2443.3, -3164, '10u27410650-3824-4-3f0--00--', { hip: [6.9, 10.5, 90] }], // 2021 W Waveland: pointed turret roof over the bay
  [-2455.3, -3209.6, '30d28000030-1224-4-3f0--00--'], // 2022 W Waveland: castle-like battlements, white wooden stair rails
  [-2450.8, -3165.7, '10v29410650-1825-4-3f01-00--', { gable: [7.4, 9.9, 91] }], // 2023 W Waveland: white scalloped shingle band between floors
  [-2458.5, -3165.3, '10t29402650-2224-4-3f01-00--'], // 2025 W Waveland: two overlapping gables, white panels between bay windows
  [-2472.7, -3208.9, '10p27410650-1220-4-3f01-00--', { gable: [7, 11.1, 93] }], // 2028 W Waveland: steep gable, white porch and stair rails
  [-2481.6, -3209.8, '30d27000030-1524-4-3f0--00--'], // 2032 W Waveland: castle-like battlements, grey wooden porch, iron fence
  [-2490.2, -3208.6, '30e28010030-1224-4-3f0--00--'], // 2034 W Waveland: castle-like battlements, white porch columns, grey stairs
  [-2494.9, -3165.5, '10x28600650-1824-4-3f01-80--', { gable: [7.6, 11.5, 91] }], // 2037 W Waveland: recessed upper balcony, glass block basement windows, all dark green
  [-2499.9, -3210.1, '20827500350-022404-3f0--00--'], // 2038 W Waveland: slate roof with small arched dormer and front gable
  [-2503.6, -3159.7, '20429000021-182d04-3f0--00--'], // 2041 W Waveland: rough pale stone base, stone bands in brick
  [-2512.5, -3210.9, '20928001062-222504-3f0--00--', { high: 8.701 }], // 2042 W Waveland: arched twin dormer, pale stone bands and porch
  [-2521.1, -3209, '20027010012-181c04-3f0--80--'], // 2044 W Waveland: white cornice, stone base, glass block basement windows
  [-2521.7, -3162.5, '10p17415650-0-40-4-3f02-00--'], // 2045 W Waveland: orange wooden stairs, evergreen before the front
  [-2529.8, -3209.2, '20028010012-122404-3f0--40--'], // 2046 W Waveland: white porch with balcony and pipe rails on top
  [-2530.9, -3161.9, '201280000---080404-3f2--00--'], // 2049 W Waveland: wide pale stone window surrounds and door frame
  [-2539.2, -3213.7, '30d26000021-1224-4-3f0--00--'], // 2050 W Waveland: rough stone, black porch roof, windows with small panes
  [-2539.2, -3159.8, '20127000021-122405-3f0--00--', { high: 8.801 }], // 2051 W Waveland: flat wide porch roof, stone porch piers
  [-2586.6, -3163.2, '20235010012-180404-3f0--00--'], // 2101 W Waveland: dark brick base, white chain fence
  [-2601.7, -3204.6, '10o28410650-1240-4-3f43-00--'], // 2104 W Waveland: shingled gable, broad white porch with stairs to the side
  [-2596.2, -3158.7, '10o28411650-0824-4-3f01-00--', { gable: [8.5, 12.4, 91] }], // 2105 W Waveland: small roof strip over the ground floor, iron fence
  [-2604.8, -3154.2, '10y28410650-1815-4-3f02-00--'], // 2107 W Waveland: green shingle band between floors, recessed upper balcony, curving stairs
  [-2614.3, -3206.7, '201220-0000-126004-3f0--00--'], // 2110 W Waveland: under reconstruction, empty window openings
  [-2614.1, -3161.6, '10y18412650-1820-4-3f03-00--'], // 2111 W Waveland: cream shingles in the gable, wide white stairs
  [-2623.7, -3208, '10n29410650-1220-4-3f02-00--'], // 2112 W Waveland: gable with clipped sides, pale stairs with blue rails
  [-2623.1, -3161.6, '10p28401650-2224-4-3f00-00--'], // 2113 W Waveland: side roof with front gable, white panel under windows, iron fence
  [-2632.3, -3211.3, '10o28410650-1524-4-3f02-20--'], // 2114 W Waveland: shingled gable, pediment porch between two bays
  [-2639.8, -3205.7, '10p18410650-1224-c-3f02-00--', { gable: [5.6, 9.6, 92] }], // 2118 W Waveland: white lace-like trim in the gable, flower box
  [-2641.5, -3158.2, '10o17412550-0820-4-3f01-00--'], // 2119 W Waveland: fan ornament in porch gable, wide triple window below
  [-2650.8, -3159.5, '10q28412650-222c-4-3f00-00--'], // 2121 W Waveland: pale shingle gable, light stone base and porch pier
  [-2655.3, -3207.5, '10n17411650-1220-4-3f02-00--', { gable: [4.9, 8.6, 96] }], // 2122 W Waveland: shingled gable peak, peaked porch with white posts
  [-2663.3, -3203.6, '10o18411650-0240-4-3f01-00--', { gable: [5, 8.3, 91] }], // 2124 W Waveland: shallow porch roof, pale stairs
  [-2670.5, -3203.8, '10m17211650-0240-4-3f02-20--'], // 2128 W Waveland: porch with small pediment, climbing plant on post
  [-2677.7, -3204, '10j26411650-0220-4-3f11-00--'], // 2130 W Waveland: dark shutters, white stairs
  [-2685.6, -3205.2, '10k28410650-0244-4-3f20-00--'], // 2132 W Waveland: round window in the gable, white porch, chimney at right
  [-2693.4, -3205.5, '20027000012-123404-3f0--20--'], // 2134 W Waveland: porch with white pediment on brick piers
  [-2700.9, -3205.5, '20027010012-123404-3f0--00--'], // 2136 W Waveland: dark peaked porch roof
  [-2708.6, -3203.7, '20117411550-023404-3f01-00--', { gable: [4.9, 8.1, 91] }], // 2140 W Waveland: bungalow, brown shingles in the gable, white eaves
  [-2717.1, -3163, '10y18412650-0840-4-3f01a00--'], // 2143 W Waveland: dark porch rails, lattice, white door with red glass
  [-2725.4, -3203.5, '10k18401650-2224-4-3f02-00--', { gable: [4.6, 8.3, 91] }], // 2146 W Waveland: white shutters, peaked porch, small round-topped vent
  [-2735, -3201.8, '20625002050-080004-3fh--10--'], // 2148 W Waveland: terrace with stone wall before tall french doors
  [-2754, -3200.5, '10x-3240650-0840-4-3f2--00--'], // 2154 W Waveland: reddish shingled roof with two gabled dormers, green shutters, cream porch
  [-2761.5, -3199.5, '10q27411650-0828-4-3f0--01--', { hip: [7, 8.7, 91] }], // 2156 W Waveland: dormer with hip roof, stone base under wide window
  [-2998.8, -3162.1, '20o23201530-020005-3f0--00--', { high: 8.201 }], // 2305-2307 W Waveland: painted all over, eye ornament on wall, black iron fence
  [-3101.1, -3187.5, '20622111530-0--004-3f0--00--'], // 2334-2336 W Waveland
  [-2464.5, -3211.9, '60j28502550-0214-4-3f11-00--', { gable: [7.3, 9.5, 91] }], // 2026 W Waveland Ave: small gabled dormer, dark brick base, black metal hood
  [-2632.1, -3155.5, '20b22402562-020004-3f1--00--'], // 2115 W Waveland Ave: steep dark roof, wide black window below
  [-2715.5, -3206.9, '60j22502550-2804-4-3f0--11--', { hip: [6.7, 10.5, 93] }], // 2142 W Waveland Ave: white dormer with curved top, dark brick base, sideways stairs
  [-2138.7, -3166.3, '20q35005521-180504-3f0--10--'], // 1845 W Waveland Ave 1: terrace over the bay, pale stone bands and top blocks
  [-2512.7, -3157.8, '2042a010012-182c04-3f0--00--'], // 2043 W Waveland Ave 1: grey stone base, white scroll ornament in porch gable
  [-2155.6, -1797.7, '10j25112250-0--4-4-3800-00--'], // 1900 W Wellington: round vent in gable, arched window, wide dark trim
  [-2163.9, -1793.9, '10j29402550-0214-4-3810-00--'], // 1902 W Wellington: modern farmhouse, black window frames, iron fence
  [-2162.9, -1748.1, '20128000021-020404-382--00--'], // 1905 W Wellington: broad pale window surrounds, iron fence, brick stairs
  [-2171.5, -1795.5, '10t12401650-12-0-4-3802-00--', { gable: [4.6, 8.9, 91] }], // 1906 W Wellington: crossed white gable boards, black shutters, flower boxes
  [-2170, -1747.8, '10o2a410650-08-0-4-3820-00--'], // 1907 W Wellington: white balcony across the upper floor
  [-2179.2, -1794.2, '10j25400650-2240-4-3840-00--'], // 1908 W Wellington: dark door, white porch rails
  [-2178.1, -1749.6, '10q274--6----854-4-380-000--'], // 1909 W Wellington: red door, white balcony over the porch, iron fence
  [-2186.7, -1792.4, '10p1c4--650-1524-4-3801000--'], // 1910 W Wellington: red door, long white wooden stairs
  [-2185.6, -1749.6, '10k18411550-1824-c-3802-00--', { gable: [4.9, 8.3, 91] }], // 1911 W Wellington: metal awning over gable window, iron porch post
  [-2192.9, -1750.8, '10n18402250-0240-4-3801-00--', { gable: [4.9, 8.6, 92] }], // 1915 W Wellington: great arched gable window, arched windows below, white porch
  [-2201.8, -1794.7, '30e25410000-0224-4-382--00--'], // 1916 W Wellington: parapet covered with shingles, rough stone front
  [-2200.8, -1750.6, '10j2d410650--820-4-3801-00--'], // 1917 W Wellington: long white stairs, pale green gable
  [-2209.7, -1791.9, '20128002250-222404-3840-00--'], // 1918 W Wellington: pale gable over arched window, slate roof, brick chimneys
  [-2208.6, -1748.2, '20427000221-020004-382--10--'], // 1919 W Wellington: three arches on each floor, stone balustrade at roof
  [-2217.1, -1795.7, '20026011040-080005-381--10--', { high: 8.601 }], // 1920 W Wellington: round window in curved gable parapet, tall gridded ground window
  [-2223.8, -1748.9, '10q2a611650-0840-4-3810f00--'], // 1923 W Wellington: dark porch on brick piers, wooden door, dark shingle gable
  [-2224.6, -1793.7, '20422000021-12-005-380--00--', { high: 8.001 }], // 1924 W Wellington: iron balcony at upper left window
  [-2231.4, -1749.1, '10j2c612650-0824-4-3811-00--'], // 1927 W Wellington: weathered wooden stairs, green window boards
  [-2240, -1797.2, '10j18411650-1210-4-3802400--', { gable: [4.9, 9.1, 90] }], // 1928 W Wellington: green door, triangular window in the gable top
  [-2247.8, -1793.1, '10j17415550-0540-4-3801000--'], // 1930 W Wellington: black shutters, red door, lattice under porch
  [-2255.5, -1790.9, '10u1c411650-12-4-4-3802-00--'], // 1934 W Wellington: high white stairs at left
  [-2259.7, -1748.5, '10k29600650-1510-4-3800-00--'], // 1935 W Wellington: steep bracketed door hood, oval window, turning white stairs
  [-2262.8, -1794.3, '10k18412250-0244-4-3803-00--', { gable: [4.9, 9.1, 90] }], // 1936 W Wellington: half round window in gable, wide porch
  [-2269.8, -1750.4, '10j2a112650-0804-c-3811-00--'], // 1939 W Wellington: arched gable window, grey window boards
  [-2278.1, -1794.1, '30d26005021-02-4-4-380--00--'], // 1940 W Wellington: rough stone courses, broad black framed windows
  [-2277.3, -1748.8, '10l1a415250-1504-4-3801000--'], // 1941 W Wellington: red door, concrete stairs on brick, brown bay roof
  [-2285.8, -1792.2, '10k17415550-0540-4-3802-00--'], // 1942 W Wellington: metal awning over the gable window, lattice porch base
  [-2285.2, -1749.3, '10y28410650-0840-4-3820-20--'], // 1943 W Wellington: small gable over the porch entrance
  [-2407.3, -1738.2, '10q27411650-0840-4-3810-00--', { gable: [7, 9.7, 91] }], // 2019 W Wellington: black stairs, double gable edge
  [-2416.4, -1748.6, '10u17411650-1820-4-3802-00--', { gable: [6, 10.2, 91] }], // 2021 W Wellington: round window in the gable, second gable, white stairs
  [-2427.9, -1745.6, '20027011012-026404-381--00-d'], // 2025 W Wellington: round black awning on white posts, iron fence
  [-2485.7, -1744.9, '10j26401550-0220-4-381--00--', { hip: [6.8, 8.1, 91] }], // 2041 W Wellington: dark lattice porch base, small porch gable
  [-2476.7, -1747, '10k2741261230204-c-381--00--'], // 2043 W Wellington: small balcony over double doors, bracketed cornice
  [-2600.9, -1745.2, '10r21410650-0200-c-3821a00--'], // 2115 W Wellington: white doors side by side
  [-2607.9, -1741.6, '20035012050-020504-3810-10--'], // 2117 W Wellington: striped brick corners, arched door and stair windows, narrow
  [-2615.9, -1746, '10s29412650-0814-c-3812-00--'], // 2121 W Wellington: tan base, concrete stairs with stepped walls, basement door
  [-2624, -1787.8, '10n25412650-2224-4-38h0-00--', { gable: [6.7, 8.3, 92] }], // 2122 W Wellington: front gable part stands before a set back entry
  [-2623.8, -1744.3, '10u31412600-0811-5-380-a00--', { high: 10.101 }], // 2123 W Wellington: white band between floors, white gabled door hood
  [-2630.4, -1740.1, '20035000050-081404-3800-00--', { high: 10.4 }], // 2125 W Wellington: deep balconies at left on three floors, arched brick entry
  [-2638.7, -1745.1, '10j184-5650-08-4-4-3801-00--'], // 2127 W Wellington
  [-2646.5, -1745, '10o25410650-12-1-4-3802-00--', { gable: [8, 11.9, 92] }], // 2131 W Wellington: blue shingle band on bay, white picket fence, front terrace
  [-2659.1, -1786.8, '10n29410650-0540-4-3800-00--'], // 2134 W Wellington: low front gable, wide white porch with lattice, side chimney
  [-2674.4, -1784.2, '10s25412650-0814-4-3810020--'], // 2138 W Wellington: small red gabled door hood, red base
  [-2681.9, -1786.8, '11222410550-0500-4-3820-00--'], // 2140 W Wellington: ochre walls, lamps beside the door
  [-2689.2, -1783.8, '10p26412650-0848-4-3810000--'], // 2142 W Wellington: red door, dark stone porch base, white rails
  [-2696.6, -1784.7, '10k21610650-0210-4-3820000--'], // 2146 W Wellington: red doors, green boards across the front
  [-2704, -1786, '10n1f335250-0224-4-3801-00--', { gable: [6.3, 10.5, 91] }], // 2148 W Wellington: two arched windows with green glass, long wooden stairs, dormer
  [-2726.4, -1791, '20b124-3500-0--000-380--00--'], // 2156 W Wellington: low plain box, grey base
  [-2802, -1738.3, '200-50100---086504-382--00--'], // 2215 W Wellington: stone bands, small dark awning
  [-2814.2, -1741.4, '10k21410650-1820-c-3801-00--', { gable: [7, 10.5, 91] }], // 2219 W Wellington: black iron balcony over the entrance
  [-2822.6, -1740.2, '10t1c511450-2824-4-3802000--'], // 2223 W Wellington: red brick base, black carved window cap, red double door
  [-2845.2, -1740.7, '10j28412650-08-4-4-3811000--'], // 2229 W Wellington: red door, grey base
  [-2848.6, -1781.4, '10n17411650-0504-4-380--10--'], // 2230 W Wellington: wide low house, single dormer, iron fence
  [-2853.5, -1738.7, '10t26410650-2804-4-3800-00--', { gable: [7.4, 9.8, 92] }], // 2233 W Wellington: pale stone middle part with own gable, side chimney
  [-2860.3, -1781.4, '10k184--650-0240-4-3801-00--'], // 2234 W Wellington: shingles in the gable, white porch rail
  [-2862.9, -1741.5, '10k18410650-0800-4-3801-10--'], // 2235 W Wellington: wide window group on the ground floor
  [-2872.7, -1736.4, '10v27212650-282c-4-3800-00--'], // 2237 W Wellington: two overlapping gables, cream strips between windows, pale stone base
  [-2876.5, -1782, '10x17241650-0224-4-3802f00--'], // 2238 W Wellington: steep porch gable, wooden door, pale gable tip
  [-2884.1, -1782.2, '20q25602050-220004-3800-00--'], // 2242 W Wellington: brick front part beside pale boarded entry part
  [-2882.3, -1736.5, '10t26412650-222c-4-3800-00--'], // 2243 W Wellington: two overlapping gables, white strips between windows, pale stone base
  [-2891.7, -1787.4, '10n27412650-2814-4-3801-00--'], // 2244 W Wellington: tall white window grid across floors, shingled gables, front terrace
  [-2154.4, -1745.8, '5052-4100---32-002-384--00e-'], // 1903 W Wellington Ave: white round corner turret, closed brown storefront
  [-2232.4, -1797.6, '10j17415550-1210-4-3801400--', { gable: [5.9, 9.5, 91] }], // 1926 W Wellington Ave: triangular window in the gable top, green door
  [-2146.9, -1451.6, '10j-34--650-0240-4-3g0--00--', { gable: [5.6, 10.4, 92] }], // 1901 W Wolfram: white porch rails, brown stairs, dark base
  [-2156.9, -1491.1, '30c22200121-0--0-4-3g2--00--'], // 1904 W Wolfram: dormers in the roof, red brick side wall
  [-2155.5, -1444.8, '10j244--5---0240-4-3g0--00--'], // 1905 W Wolfram: white porch rail, red stairs
  [-2163, -1441.7, '10j-2415650-0--0-4-3g0--00--', { gable: [5.9, 9.5, 91] }], // 1907 W Wolfram St: plain gable house with grey roof
]);
