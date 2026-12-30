import { photos } from './photo';

/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */
export const seen = photos([
  [-2138.5, -2238, '60j-14--500-0--0-4-3g0--00---'], // -: long low white garage block
  [-2599.2, -3428.8, '204-2310550-0--004-3f0--00--1'], // -: small old cottage behind iron fence and magnolia
  [-2617.2, -3771.8, '204-3002021-025404-3f0--00--1'], // -: deep balconies set between brick piers with pale stone caps
  [-2801, -3248.5, '20123410250-082004-3f20-00--3'], // -: round-headed upper windows, low porch roof across the front with small gable
  [-2641.7, -2955.7, '200370100---0--404-1n2--80--3'], // 2121 Addison Unit 3: glass block basement windows, pale stone blocks at window corners
  [-2761.3, -1808.4, '20132001500-0--004-380--00--3'], // 3014 Leavitt 1: balconies at right corner, trees on roof terrace, wooden fence
  [-2846.2, -2834.4, '20329002050-022404-3f11-00--2'], // 3517 N Bell: small pointed dormer at left, black porch gable on pale posts
  [-2846.6, -2843.4, '10k18411650-1224-4-3f01-20--1'], // 3521 N Bell: white shingles in the gable, white pediment over porch
  [-2846.1, -2852, '20029010000-123404-3f0--80--4'], // 3523 N Bell: corbelled brick, glass block basement windows
  [-2846.3, -2870.5, '20128000000-12340c-3f0--20--4'], // 3529 N Bell: red stairs, white pediment with ornament over porch
  [-2846.3, -2879.9, '20038010000-12340c-3f0--00--4'], // 3531 N Bell: taller than its neighbors, dark wide stairs
  [-2891.7, -2888.6, '20717112050-18-404-3f01-00--1'], // 3534 N Bell: bay with crenellated parapet, clipped gable, iron fence
  [-2845.2, -2888.7, '20228010000-122404-3f0--00--4'], // 3535 N Bell: darker brick base, white porch posts
  [-2891, -2897.9, '20528000050-080d04-3f0--10--4', { hip: [7.8, 9.9, 1] }], // 3536 N Bell: pale stone bands round tall ground floor windows
  [-2847, -2898.1, '20028000000-123404-3f0--00--4'], // 3537 N Bell: corbelled brick under the parapet, dark metal porch roof, turning stairs
  [-2892, -2905.4, '20127010070-18640c-3f0--00--4'], // 3540 N Bell: frieze of pale arches in the brick, raised parapet posts
  [-2846.9, -2908.2, '30c29200060002-4-4-3f21-00--3', { high: 8.101 }], // 3541 N Bell: slate mansard with small dormers, wall lamps between tall windows
  [-2891.1, -2915.6, '20129310021-18241c-3f0--20--4'], // 3542 N Bell: pediment with diamond over porch
  [-2848.1, -2915.1, '20422002330-221004-3f0--00--3'], // 3543 N Bell: flared small roof over the projecting centre
  [-2884.4, -3002.2, '20421301000-050004-3f0--00--7'], // 3602 N Bell: long side of corner block of flats
  [-2857.8, -3005.5, '20932102500-0--004-3f0--00--2', { round: true }], // 3605-3607 N Bell: new plain grey block with a set-back right part
  [-2893.6, -3034.9, '200220-0000-182004-3f0--00--4'], // 3614 N Bell: dark metal porch roof
  [-2848.8, -3035.5, '20028010000-12340c-3f0--00--4'], // 3615 N Bell: red stairs, corner by the alley, fine brick frieze
  [-2850.3, -3044.6, '20328000021-123404-3f0--00--4'], // 3617 N Bell: keystones over the bay windows, dark metal porch roof
  [-2895.3, -3045.5, '20125012030-020404-3fh--00--2'], // 3618 N Bell: crenellated parapet, narrow entrance wing at left
  [-2895.2, -3052.3, '20129010000-183404-3f0--00--4'], // 3620 N Bell: stone stairs with thick balustrades
  [-2850.4, -3053.7, '20028010000-123404-3f0-000--4'], // 3621 N Bell: red door, wooden stair rails
  [-2895.6, -3062.3, '2002a000021-183404-3f0--00--4'], // 3624 N Bell: dark metal porch roof, dark high stairs
  [-2850.3, -3063.8, '20429002321-081404-3fh--00--2'], // 3625 N Bell: wide window groups at left, stairs with pale walls
  [-2895.5, -3070.4, '20727000000-183404-3f0-f00--4'], // 3626 N Bell: wooden doors under brick porch
  [-2849.6, -3072.2, '20027000000-123404-3f0--00--4'], // 3627 N Bell: greenish metal porch roof
  [-2850.9, -3081.2, '20028010000-123404-3f0--00--4'], // 3629 N Bell
  [-2896.2, -3081, '20128000000-183404-3f0--00--4'], // 3630 N Bell: dark metal porch roof
  [-2851.3, -3090.6, '20028000000-123504-3f0--00--4'], // 3631 N Bell: corbelled brick under the parapet, pale stone bands
  [-2896.1, -3089, '20138000021-182404-3f0--00--4'], // 3632 N Bell: taller than its neighbors
  [-2895.7, -3100.3, '20725102330-021404-3fh--00--2'], // 3636 N Bell: crenellated parapet, entrance wing at left, arched basement window
  [-2850.2, -3100.9, '20025002030-081404-3fh--00--1'], // 3637 N Bell: arched stone door hood, blocked window over door, arched basement window
  [-2895.8, -3109.5, '20127001121-02-404-3fh--00--2'], // 3638 N Bell: broad arched upper windows with pale surrounds
  [-2851.7, -3108.9, '20028000000-123404-3f0-400--4'], // 3639 N Bell: green door, dark metal porch roof
  [-2851.7, -3118, '20128010000-12340c-3f0--80--4'], // 3641 N Bell: white stairs, glass block basement windows
  [-2896.7, -3116.3, '20929010000-080c05-3fg--10--3', { high: 9.1 }], // 3642 N Bell: deep corner porch at left, pale stone base
  [-2895.4, -3125.2, '20128010021-183404-3f0-200--4'], // 3644 N Bell: corbelled brick under the parapet, orange wooden doors
  [-2852.3, -3125.9, '20127010000-123004-3f0--00--4'], // 3645 N Bell: corbelled brick frieze
  [-2896.6, -3134.5, '20128010000-183404-3f0--00--4'], // 3648 N Bell
  [-2851, -3135.9, '2012a050000-123404-3f0--00--4'], // 3649 N Bell: dark metal porch roof, white wall under the porch
  [-2896.7, -3144.9, '20128000000-183004-3f0--00--4'], // 3650 N Bell: dark porch roof
  [-2852.5, -3145.5, '20028010000-123404-3f0--00--4'], // 3651 N Bell: white lattice under porch, green metal porch roof
  [-2897.4, -3154.1, '20028010000-18340c-3f0--20--4'], // 3654 N Bell: black pediment with white scroll ornament over porch
  [-2851.4, -3154.2, '20225012030-081414-3fh--a0--2'], // 3655 N Bell: stone pediment over door, glass block basement, diamond ornaments
  [-2902.7, -3162.2, '20121311000-050004-3f0--00--7'], // 3656 N Bell: long side of corner block of flats
  [-2902.7, -3191.4, '20125000000-050504-3f0--00--7'], // 3700 N Bell: long side of corner flats, pale bands
  [-2847.6, -3193.8, '20125311000-050404-3f0--00--8'], // 3701 N Bell: long side of corner block of flats, three chimneys
  [-2898.2, -3199.9, '20028010000-183404-3f0--40--4'], // 3702 N Bell: balcony with iron rail on the porch, stone urns
  [-2852.2, -3201.8, '20227000000-123404-3f0--00--4'], // 3703 N Bell: white inside shutters, large flowering shrub
  [-2897.5, -3210.6, '20127010000-183404-3f0--80--4'], // 3706 N Bell: white wooden stair rails, glass block basement windows
  [-2853.6, -3211, '20027000000-123404-3f0--00--4'], // 3707 N Bell: white inside shutters, dark porch roof
  [-2853.8, -3219.9, '20027000000-123404-3f0--00--4'], // 3709 N Bell: dark metal porch roof
  [-2899.4, -3219.7, '20128010000-163404-3f0--00--3'], // 3710 N Bell: white wooden stair rails
  [-2853.9, -3229, '20128000000-123004-3f0--00--4'], // 3711 N Bell: white cornice on the porch
  [-2897.4, -3228.4, '20529300000-163504-3f0--00--3'], // 3712 N Bell: grey wooden stairs, dark stone bands
  [-2897.9, -3237.4, '20128010000-183404-3f0--00--3'], // 3714 N Bell: corbelled brick under the parapet
  [-2854, -3238.2, '20028000000-123004-3f0--00--4'], // 3715 N Bell: dark metal porch roof, black iron rails
  [-2898, -3246.4, '20128000000-183404-3f0--80--3'], // 3718 N Bell: corbelled brick, glass block basement windows
  [-2853.1, -3247.7, '20127010000-123004-3f0--20--4'], // 3719 N Bell: reddish wooden pediment over porch, brown wooden stairs
  [-2899.5, -3255.8, '20127010000-18340c-3f0--00--4'], // 3720 N Bell: dark red wooden stairs
  [-2852.7, -3257.6, '20025042030-080404-3fh--00--2'], // 3723 N Bell: stepped stone door surround, crenellated wing, arched basement window
  [-2898.4, -3264.7, '20022010000-18300c-3f0--20--4'], // 3724 N Bell: white pediment over porch
  [-2854.7, -3264.4, '20128010000-12340c-3f0--00--4'], // 3725 N Bell: corbelled brick frieze, red stair rails
  [-2855.1, -3275.2, '10n28410650-1224-4-3f01-20--4', { gable: [7.4, 11.1, 2] }], // 3727 N Bell: side dormers, white pediment porch, white wooden stairs
  [-2898.4, -3283.8, '20127010050-082404-3f20-00--3', { gable: [7.3, 8.8, 2] }], // 3730 N Bell: small porch with round arch and slim white columns
  [-2855, -3283.9, '20028000000-123404-3f0--40--4'], // 3731 N Bell: balcony with metal rail on the porch
  [-2898.6, -3291.3, '20027010000-18300c-3f0--00--4'], // 3732 N Bell
  [-2855.6, -3293.2, '10m28410650-0224-c-3f21-20--2', { gable: [7.1, 11.3, 1] }], // 3733 N Bell: white pediment porch and stairs, shingled gable
  [-2900.3, -3301.5, '20528010000-18340c-3f0--20--4'], // 3736 N Bell: cream pediment over the porch
  [-2855.8, -3302.6, '10y27310650-1215-c-3f01-00--4'], // 3737 N Bell: dark brown edges, shingled band between floors
  [-2856, -3311.8, '10v28210650-1224-4-3f01f00--4'], // 3739 N Bell: darker green shingles in the gable, brick base, wooden door
  [-2896.9, -3310.6, '10z17412650-1201-4-3f01-00--1', { gable: [4.8, 9.5, 1] }], // 3740 N Bell: red below, white band above, red gable, white stair wall
  [-2897.2, -3320.1, '10q17211650-0800-4-3f01010--1'], // 3742 N Bell: dark shingled gable, red door, skirt roof with brackets
  [-2855.6, -3320.6, '20128000000-123404-3f0--20--4'], // 3743 N Bell: black pediment with white ornament over porch
  [-2857.5, -3332.1, '10k17410650-1224-4-3f01-00--2'], // 3745 N Bell: shingled porch gable, white wooden stairs
  [-2900.2, -3330.3, '20122012030-0--004-3f0--00--1'], // 3746 N Bell: crenellated parapet, big fir hides the entrance
  [-2901.1, -3338.3, '20q29001050-022c04-3f10-00--2'], // 3748 N Bell: pale stone at ground floor right, dark roof edges
  [-2856.1, -3340.8, '200120--250-024004-3f01-00---', { gable: [4.8, 9.1, 2] }], // 3749 N Bell: small round windows, wide brick porch with its own gable
  [-2856.4, -3348.3, '10j28410650-1224-4-3f01-00--4', { gable: [7.1, 10.7, 2] }], // 3751 N Bell: purple porch posts and stairs
  [-2901.5, -3356.3, '30d27000021-3820-4-3f0--40--4'], // 3754 N Bell: turret with raised parapet, balcony with iron rail over porch
  [-2857.2, -3355.7, '200-7412050-050414-3f0--10--1'], // 3755 N Bell: bungalow with green roof, low dormer, diamond panes, white urns
  [-2905.3, -3364.9, '20121300000-050004-3f0--00--7'], // 3756 N Bell: long side of corner block of flats
  [-2853.8, -3366.2, '2032a001050-082c04-3f0--01--3', { hip: [8.2, 10.6, 1] }], // 3757 N Bell: two dark dormers, stone porch columns, pale stone base
  [-2906.9, -3393.9, '20035012070-140404-3f0--10--7', { round: true }], // 3800 N Bell: wide block of flats, open balconies over an arched entrance
  [-2856.5, -3404.5, '10j22410650-1240-4-3f41-00--3'], // 3803 N Bell: full porch with dark metal roof, white shingles above
  [-2901.3, -3402.7, '20725102340-081404-3fh--00--2'], // 3804 N Bell: round-topped parapet, arched basement window, set-back entrance wing
  [-2900.4, -3411.8, '20027702300-0--405-3f0--00--1', { high: 8.8 }], // 3806 N Bell: two wide dark window groups, big tree before the right side
  [-2901.3, -3421.2, '10k28400650-1840-4-3f41000--4'], // 3810 N Bell: full porch with cream railing and lattice, red door
  [-2857.4, -3422.9, '10v28410650-1450-4-3f01-00--3'], // 3811 N Bell: balcony with white rail over porch, fish-scale shingles in gable
  [-2858.1, -3432, '10j19412650-0840-4-3f01-00--1'], // 3813 N Bell: wide window in gable, curved porch with small peak, lattice below
  [-2858.8, -3440.8, '10l28110650-1234-4-3f01-00--4', { gable: [7.1, 10.8, 1] }], // 3817 N Bell: ochre plaster front
  [-2902.1, -3449.5, '10t1c410650-1824-4-3f0--01--3', { hip: [5.7, 8.7, 2] }], // 3818 N Bell: dormer in the roof, high wooden stairs, garden flat below
  [-2858.8, -3450.5, '10j17415650-0240-4-3f01-00--1'], // 3819 N Bell: white wooden stairs, grey porch roof
  [-2903.6, -3459.5, '20125012030-021414-3fh--20--2'], // 3822 N Bell: white pediment over door, entrance wing at left, diamond ornaments
  [-2857.8, -3458.9, '10m28411650-0244-4-3f11-00--2'], // 3823 N Bell: honey-coloured shingles, two stepped gables, white porch
  [-2902.9, -3467.5, '10k27410650-1840-4-3f4--01--4', { hip: [7, 10.6, 2] }], // 3824 N Bell: big dormer with clipped gable, full porch with columns
  [-2857.6, -3467.1, '20127000021-123c04-3f0--00--4'], // 3825 N Bell: dark heavy cornice, rough stone base
  [-2857.5, -3475.8, '20425000150-080004-3f00e10--4', { gable: [7, 9.8, 3] }], // 3827 N Bell: red-brown wooden door under a brick arch, wide low gable
  [-2902.5, -3475.7, '205290000500020405-3f01-10--4', { high: 8.201 }], // 3828 N Bell: three small dormers, arched stone door surround, small iron balconies
  [-2900.1, -3486.1, '20528001021-082404-3f0--00--3'], // 3830 N Bell: small dark porch roof on white columns, stone window frames
  [-2857.9, -3487.6, '20425032330-081404-3fh--00--2'], // 3831 N Bell: crenellated parapet, arched door hood, stone urn, arched basement window
  [-2903.3, -3495.1, '10v28210650-1825-4-3f01-00--4', { gable: [7.4, 10.9, 2] }], // 3832 N Bell: cream railing along a front deck, brown shingled band
  [-2858.1, -3495.9, '20128010021-123c04-3f8--00--4'], // 3835 N Bell: yellowish cornice, pale stone ground floor, red stairs
  [-2858.7, -3505.1, '10m28410650-1221-4-3f01-00--4'], // 3837 N Bell: cream shingled gable, red shingled band, blue edges
  [-2903.7, -3513.4, '10o27410650-1820-4-3f01-20--4'], // 3840 N Bell: steep big gable, porch with ornamented pediment
  [-2860.3, -3514.2, '10o28410650-1440-4-3f41-00--4'], // 3841 N Bell: steep gable, full porch, grey stairs
  [-2903.4, -3521.3, '20529300000-183004-3f0-f00--3'], // 3842 N Bell: dark wooden doors, wide dark stairs
  [-2860.7, -3523, '10k29410650-122d-c-3f81-00--4', { gable: [7.4, 11.1, 1] }], // 3843 N Bell: brown shingled band, grey stone ground floor
  [-2858.6, -3532.2, '20028000030-123404-3f0--40--4'], // 3845 N Bell: solid brick porch with terrace on it, wide stone stairs
  [-2902.3, -3540.5, '10u27410650-0840-4-3f20-00--3'], // 3848 N Bell: full white porch with tapered posts, blue gable
  [-2859.2, -3541.8, '60j2c500550-0214-4-3f01-00--4', { gable: [8, 11.1, 2] }], // 3849 N Bell: small pointed dormer at left, black roof, dark brick base
  [-2861.4, -3550.6, '10k28410650-1225-c-3f01-00--4'], // 3851 N Bell: green shingled band, green stairs and doors
  [-2908.6, -3557.4, '20028008321-280004-3f0--10--4'], // 3852-3854 N Bell: dark metal panels between tall windows, brick posts with iron fence
  [-2859.7, -3559.6, '20028000030-123404-3f0--20--4'], // 3855 N Bell: black pediment with ornament over porch
  [-2907, -3568.4, '20027000000-020404-3f2--10--3'], // 3858 N Bell: arched french windows at ground floor, stone slab over door
  [-2914.5, -3596.4, '20027710300-0--404-3f2--80--3', { round: true }], // 3900 N Bell: long plain side of a corner house, glass block basement
  [-2905.7, -3610, '20227010050-182404-3f0--01--4', { hip: [7.4, 11.1, 2] }], // 3904 N Bell: large dormer in the roof, garden, potted shrubs beside stairs
  [-2906.2, -3629.1, '10q25410650-1820-4-3f01-00--4'], // 3910 N Bell: dark house with white edges, steep gable
  [-2907, -3637.3, '200270100122182504-3fg--00--4'], // 3912 N Bell: stone bands around the bay
  [-2907.9, -3647.5, '20028010021-183404-3f0--20--4'], // 3916 N Bell: small raised curve on parapet, wide pediment over the porch
  [-2907.9, -3665.9, '20929002050-084404-3f1--00--2', { hip: [7.8, 9.4, 2] }], // 3922 N Bell: full porch on tapered pale piers, stone corner blocks
  [-2907.1, -3684.3, '10m28310650-1834-c-3f01-00--4', { gable: [7.4, 10.9, 1] }], // 3928 N Bell: dark brown edges, porch on red brick piers
  [-2907.5, -3693.6, '20929001050-020d04-3f00-00--4'], // 3932 N Bell: pale stone base and bands, wide low gable, iron fence
  [-2908.1, -3703.6, '10m29210650-1824-4-3f01-00--4', { gable: [7.2, 11.2, 1] }], // 3934 N Bell: brown-tan boards, wide brown wooden stairs
  [-2909.3, -3712.9, '60j28502550-0214-4-3f10-00--2'], // 3938 N Bell: gable at right, black roof edges, dark brick base
  [-2910.1, -3722.2, '20013412050-080004-3f01-10--1', { gable: [4, 7.9, 2] }], // 3942 N Bell: brick bungalow, flower boxes under the gable window
  [-2900.2, -3272.7, '20924000050-080404-3f0--00--4', { hip: [7, 10.8, 180] }], // 3726 N Bell Ave: pale stone frames, low dark hipped roof
  [-2854.7, -3413.1, '20028010021-122414-3f0--00--4'], // 3807 N Bell Ave: diamond panes in the windows, white porch posts
  [-2903.8, -3430.8, '20128001021-080c04-3f0--00--3'], // 3812 N Bell Ave: open parapet with three slots, pale stone base and window frames
  [-2906.3, -3530.9, '20028010021-183404-3f0--20--4'], // 3844 N Bell Ave: white pediment over the porch
  [-2910.2, -3619.1, '20o27002050-281404-3f0--00--2', { hip: [7.4, 9.1, 180] }], // 3908 N Bell Ave: dark hipped roof, whitish grey brick
  [-2908.1, -3674.9, '20a2a002050-020404-3f1--10--2'], // 3926 N Bell Ave 1: tan stone window frames on dark brick, steep dark roof
  [-3053.1, -3143.3, '20122310-00-12-004-3f0--00--4'], // 3651 N Claremont: ivy over the front
  [-3097.7, -3149.3, '20127305350-08-404-3fh--00--2'], // 3654 N Claremont: very wide windows at left, small gable in the parapet
  [-3053.5, -3152.4, '20b28400500-052404-3f2--00--3'], // 3655 N Claremont: painted front, wide dark porch roof on four white posts
  [-3098.8, -3161.2, '20527312350-02-404-3fh--00--1'], // 3656 N Claremont: corner house, raised gable and piers on the parapet
  [-3099.3, -3196.1, '201233-2-00-082004-3fh--00--1'], // 3702 N Claremont: porch with pale square posts
  [-3099.7, -3206.3, '20122410-00-0--004-3f2--00--2'], // 3706 N Claremont
  [-3055.1, -3391.3, '20727012070-025404-3fh--00--1'], // 3801 N Claremont: corner house, small balconies at left, long side with same brick
  [-3103.8, -3399.9, '20128310500-182004-3f0--00--4'], // 3804 N Claremont: porch with round metal roof
  [-3102.8, -3409.1, '20122000000-182004-3f0--00--3'], // 3806 N Claremont: wide light porch roof
  [-2844.7, -1897, '20a32008500-020004-1o0--10--1'], // 3045 N Clybourn: glazed black brick, pale balconies at the right
  [-2363.1, -1705.3, '20132012021-0--004-1v0--00--1'], // 2940 N Damen: round arched window groups on first and third floor, iron fence
  [-2315.2, -1736, '200320180---0--004-1v0--00--2'], // 2953 N Damen: iron balconies before the wide windows, iron fence
  [-2319.9, -1744.1, '10j22412650-0-90-4-3801-00--1'], // 2955 N Damen: closed front porch on two floors, rows of small windows
  [-2312.6, -1755.1, '40641010530-050004-380--00--4', { round: true }], // 2959 N Damen: corner block, stone door frame, strip of roof tiles on parapet
  [-2317.7, -1784.1, '20032702550-020004-38h--10--2'], // 3001 N Damen: corner house with broad pointed gable parapet
  [-2368.1, -2023.5, '20022712500-0--004-1v0--00--1'], // 3112 N Damen
  [-2371, -2107.7, '10p23410650-1810-4-1v01-00--4'], // 3140 N Damen: porch with thin iron posts, angled front
  [-2385.8, -2871.9, '10q12411650-0820-4-3f01-20--1', { gable: [4.6, 8.7, 1] }], // 3526 N Damen: small gabled porch at the right
  [-2386.6, -2879.3, '10p19411650-0824-4-3f01-00--1', { gable: [5.1, 8.4, 1] }], // 3528 N Damen: dormer along the roof side, white stair rails
  [-2388.3, -2887.2, '10m29410650-1824-4-3f01-00--4'], // 3530 N Damen: dark red porch gable with gold ornament, white shingles in the gable
  [-2387.2, -2895.5, '10o18411650-0840-4-3f04-00--1'], // 3532 N Damen: half round window in the gable, white porch rails
  [-2387.3, -2910.1, '10n184--650-0824-4-3f01-00---', { gable: [4.8, 8.3, 1] }], // 3538 N Damen: small hipped porch, white stair rails
  [-2344.6, -2910, '20025712330-020404-3fh-400--1'], // 3539 N Damen: tall narrow stair window, dark green door
  [-2347.2, -3035, '20027620021-182504-3fg--00--4'], // 3611 N Damen: dark green cornice, pale stone bands
  [-2397.5, -3042.3, '20q36005000-080404-3f0--10--1'], // 3614 N Damen: deep balconies cut into the front, glass rails
  [-2346.8, -3042.4, '20628010021-125404-3f0--00--4'], // 3615 N Damen: brown wooden balcony over the porch
  [-2346.9, -3048.9, '20227000021-120404-3f0--80--4'], // 3617 N Damen: iron balcony over the door, glass blocks in the pale base
  [-2337.8, -3057.4, '20337012050-080104-3f0--10--3'], // 3619 N Damen: stone gable cap, broad stone bands
  [-2392.6, -3066, '20137002021-080804-3f9--10--2'], // 3622 N Damen: stone ground floor under brick, iron balconies
  [-2392.9, -3104.2, '10o27400650-1854-4-3f01000--4'], // 3634 N Damen: red door, small balcony over the porch
  [-2348.2, -3125.5, '10z-7413650-0244-4-3f0--00--1', { gable: [6.7, 10.8, 1] }], // 3641 N Damen: dark red upper wall, white porch at the side of red stairs
  [-2394, -3127.1, '10o22410650-0820-4-3f21-00--3'], // 3642 N Damen: plain front, white porch posts
  [-2347.1, -3134.2, '20937005000-080404-3f0--10--1'], // 3645 N Damen: deep balconies cut into the front, dark brick ground floor
  [-2393.9, -3142.5, '10k1c411650-0814-4-3f01700--1', { gable: [5.5, 9, 2] }], // 3646 N Damen: clipped gable, dark blue door, long white stairs
  [-2347.9, -3144.7, '60n35202550-0804-4-3f10-00--2', { gable: [10.4, 12.4, 1] }], // 3647 N Damen: dark roof edge, lower wing with the door
  [-2391.3, -3165.1, '10o28400650-1814-4-3f01a00--4'], // 3654 N Damen: white door, dark wooden stairs
  [-2396.1, -3207.4, '20439010021-183504-3f0--00--4'], // 3702 N Damen: yellow stair rails, pale stone bands
  [-2345.6, -3211.9, '20425012521-2-0404-3f0--00--3'], // 3705 N Damen: tall gridded window in the raised middle part
  [-2351.4, -3219.8, '20429010021-183404-3f0--00--4'], // 3707 N Damen: white porch gable with a ring on top, dark red stairs
  [-2350.3, -3226.6, '20425012330-020414-3fh--00--2'], // 3709 N Damen: set back entrance wing, small stone diamond
  [-2396.1, -3231.6, '20528310021-183404-3f0--00--4'], // 3710 N Damen: porch gable with cream ornament
  [-2349.5, -3234.9, '20029010040-123404-3fg--00--4'], // 3711 N Damen: white porch gable, curved stone piece on the parapet
  [-2349.6, -3242.4, '20029410000--22404-3f0--00---'], // 3715 N Damen: large blue spruce before the front
  [-2350.1, -3249.8, '20037005021-080404-3f1--10--2'], // 3717 N Damen: deep balconies cut into the front
  [-2350.2, -3257.7, '20029000021-123404-3f0--20--4'], // 3719 N Damen: dark pointed porch roof, pale wooden stairs
  [-2349.4, -3323.9, '20337002021-240504-3f0--00--2'], // 3741 N Damen: wide double front, iron balconies, pale stone bands
  [-2350.3, -3335.6, '20038005021-080405-3f0--10--1', { high: 13.9 }], // 3745 N Damen: deep balconies, top floor set back behind terrace
  [-2348.5, -3342.8, '20338005000-080404-3f0--10--1'], // 3747 N Damen: deep balcony, top floor set back behind terrace
  [-2351.3, -3350.7, '10k28410650-1224-4-3f01-40--4', { gable: [7.1, 10.9, 1] }], // 3751 N Damen: green porch roof with balcony rail
  [-2351.2, -3358.3, '10o28410650-1224-4-3f01-80--4', { gable: [7.4, 10.8, 2] }], // 3753 N Damen: glass blocks in the basement, white lattice
  [-2351.5, -3366, '20337005021-080404-3f1--10--2'], // 3755 N Damen: deep balconies with crossed iron rails
  [-2400.3, -3431.4, '20127010070-185404-3f0--00--4'], // 3810 N Damen: balcony with wooden rail over the porch
  [-2400, -3440.7, '20128010021-183c04-3f0--00--4'], // 3812 N Damen: green awning over upper right window, stone base
  [-2352.7, -3443.9, '20131002121-020004-3f0--10--3'], // 3815 N Damen: arched windows with iron balconies, narrow arched side windows
  [-2399.1, -3449.7, '10n28410650-1840-4-3f41-20--4'], // 3816 N Damen: white stair posts, small gable on the porch roof
  [-2353.1, -3455.1, '10p26410650-1240-4-3f4--01--4', { hip: [6.9, 11.3, 1] }], // 3817 N Damen: dormer, white picket fence, stone porch piers
  [-2353.5, -3465.9, '2002e710500-122504-3f0--00--4'], // 3821 N Damen: striped metal awnings over all windows, high grey stairs
  [-2401.7, -3467.3, '20136002021-080504-3f1--10--2'], // 3822 N Damen: wide arched window at the top, broad stone bands
  [-2399.5, -3477.5, '10o22410650-1851-4-3f01-00--4'], // 3824 N Damen: brown band and balcony between the floors
  [-2400.5, -3486.5, '20139000021-183404-3f0--00--4'], // 3828 N Damen: small framed stone panels under the top windows
  [-2400.9, -3504.7, '20128010021-183504-3f0--00--4'], // 3832-3834 N Damen: pale stone bands, white porch cornice
  [-2353.5, -3514.5, '20138012050-020004-3f01-10--3'], // 3837 N Damen: large triangular window in the gable, iron balconies
  [-2353.7, -3523.5, '20039012040-080405-3fh-a10--2', { high: 12.4 }], // 3839 N Damen: small balconies over white door, arch over top window
  [-2401.3, -3521.7, '20136010040-182d04-3f0--00--4'], // 3840 N Damen: stone ground band, porch with pale columns
  [-2354.1, -3532.6, '10v26111650-0260-4-3f11200-42'], // 3843 N Damen: green awning, orange wooden door, large shingled gable
  [-2347.8, -3568.5, '20037002000-025404-3f0--00--1'], // 3855 N Damen: brick balconies on piers, set back top floor
  [-2391.6, -2924.9, '10q26412650-0240-4-3f00-00--1'], // 3542 N Damen Ave: dark skirt roof over full porch, white railing
  [-2401.7, -3458.9, '10p27410650-0840-4-3f2--21--3', { hip: [7, 12.2, 1] }], // 3818 N Damen Ave 2: gabled dormer in the hip roof, white porch rail
  [-2351.9, -3551.8, '204375055---025404-3f0--00--1'], // 3851 N Damen Ave 3: glass-railed balconies in black panels between brick piers
  [-2659, -3149.8, '20537311570-021004-3f0--00--3', { round: true }], // 3647 N Hamilton: raised corners on the parapet
  [-2692.9, -3164.6, '10r22412650-0--0-4-3f0--00--2'], // 3656 N Hamilton: corner house, wide dormer, white corner boards, garage wing at the right
  [-2695.8, -3407.8, '20637010530-0--404-3f2--00--3', { round: true }], // 3802-3804 N Hamilton: battlement parapet, high hedge before the wall
  [-2703.4, -3438.8, '10j28400650-3240-4-3f41-00--5'], // 3814 N Hamilton: round corner turret, dark iron fence
  [-2653.3, -3439.5, '30c28200040-1224-4-3f0--40--5'], // 3815 N Hamilton: stone balustrade over porch, carved top piece
  [-2703.4, -3448.1, '20128000000-183404-3f0--00--4'], // 3816 N Hamilton: porch gable with dark ornament
  [-2654.1, -3449.7, '10p29411650-0244-4-3f11-00--2', { gable: [7.4, 11.1, 2] }], // 3817 N Hamilton: double gable, white shingled front gable, small porch gable
  [-2704, -3458.9, '20527500421-182c04-3f0--00--4'], // 3820 N Hamilton: black cornice, white porch columns, stone base
  [-2656.1, -3459.9, '10y27303650-0248-4-3f01-00--2', { gable: [7, 9.7, 1] }], // 3821 N Hamilton: pale stone porch base, arched porch gable, oval gable window
  [-2657, -3466.3, '10y28300650-0548-4-3f21-00--3', { gable: [8, 11.7, 2] }], // 3823 N Hamilton: arched porch gable, pale stone porch base
  [-2704.2, -3467.4, '20129010000-122504-3f0--00--4'], // 3824 N Hamilton: pale stone bands
  [-2704.3, -3476.6, '20129000350-020404-3f00-00--4'], // 3826 N Hamilton: double gable with black edge, gridded windows
  [-2655.4, -3477.2, '10q-1413650-0-20-4-3f0--00--3'], // 3827 N Hamilton: tall pale brick chimney, wooden porch posts, wing set far back
  [-2703.8, -3484.2, '20528010021-183404-3f0--00--4'], // 3828 N Hamilton: wide porch roof
  [-2655.8, -3486.2, '10q-3412650-0540-4-3f0-200--3'], // 3831 N Hamilton: metal roof, long dormer, brown wooden posts, orange door
  [-2702.5, -3494.4, '10j26410650-1820-4-3f01-00--4'], // 3832 N Hamilton
  [-2654.2, -3497.5, '20029010421-123404-3f0--00--4'], // 3833 N Hamilton: yellow cornice and porch, carved top piece
  [-2656.6, -3507, '10j26710650-1220-4-3f0--01--4', { hip: [6.7, 10.8, 2] }], // 3835 N Hamilton: dark red roof edges
  [-2704.7, -3510.8, '20128300000-183004-3f0--00--4'], // 3838 N Hamilton: white porch gable with ornament
  [-2655.2, -3515.8, '20029010021-125404-3f0--00--4'], // 3839 N Hamilton: white bracketed cornice, balcony on porch, red steps
  [-2704.3, -3520.8, '10p25410650-1820-4-3f01-00--4'], // 3840 N Hamilton: wide low gable window, white stairs
  [-2660, -3525.5, '10l29412650-2240-4-3f40200--2'], // 3843 N Hamilton: double gable, turned porch posts, orange door
  [-2703.7, -3528.5, '10u-8413650-0840-4-3f0--00--2', { gable: [6.4, 11.1, 1] }], // 3844 N Hamilton: arched porch roof over the stairs, white rails
  [-2658.2, -3535.8, '10j27410650-0240-4-3f2--01--2', { hip: [7, 8.6, 2] }], // 3845 N Hamilton: grey shutters, dormer
  [-2701.9, -3538.5, '10m18411650-0894-4-3f01-00--1'], // 3846 N Hamilton: closed front porch, red brick base, white stairs
  [-2702.3, -3547.1, '10o26402650-0810-4-3f10-20--2'], // 3848 N Hamilton: steep small gable over door, gridded windows
  [-2658.6, -3543.8, '10o27411650-0540-4-3f00-00--2', { gable: [7, 10.5, 2] }], // 3849 N Hamilton: large shingled gable, white iron porch posts, lattice
  [-2706.3, -3553, '10n29411650-0240-4-3f00-20--1'], // 3850 N Hamilton: gabled porch over white stairs, lattice
  [-2657.7, -3553.3, '10m19410650-3540-4-3f01-20--3', { gable: [5.1, 8.9, 1] }], // 3851 N Hamilton: turret dormer with pointed roof, white stairs
  [-2704.7, -3561.3, '10k17301650-0830-4-3f01-00--1', { gable: [5.1, 9.4, 1] }], // 3854 N Hamilton: dark brown porch with low gable
  [-2660.2, -3563.2, '10u28412650-0240-4-3f00-00--1'], // 3855 N Hamilton: arched window on the porch, paired white posts
  [-2658.1, -3571.1, '10j-2410650-0540-4-3f0-000--4'], // 3857 N Hamilton: red door, dormer
  [-2657, -3603.6, '30d26010070-1224-4-3f0--00--4'], // 3901 N Hamilton: grey porch, iron fence
  [-2705.4, -3602.1, '10j22410650-1640-4-3f4--01--4', { hip: [7, 8.8, 1] }], // 3902 N Hamilton: oval window in the middle, dormer, gridded upper windows
  [-2706.6, -3613.1, '10q22600650-1820-4-3f01-00--4'], // 3904 N Hamilton: white shingled gable with carved ornament, porch gable
  [-2656.3, -3615, '30d29000021-1224-4-3f0--00--4'], // 3905 N Hamilton: curved stone balcony over the door
  [-2707.6, -3622, '206294100---08240c-3f0--00---'], // 3908 N Hamilton: pale concrete stairs, big spruce before the front
  [-2705.1, -3631.1, '10m18411650-182c-4-3f01-00--1'], // 3910 N Hamilton: stone base, brown wooden stairs
  [-2659.9, -3635.1, '10j29401650-0840-4-3f11-00--2'], // 3911 N Hamilton: red brick porch piers, metal porch roof
  [-2707.7, -3640.4, '20022010000-182104-3f0--00--4'], // 3912 N Hamilton: pale stone bands
  [-2657.9, -3644.3, '202280000120122404-3f0--00--4'], // 3915 N Hamilton: dark cornice, black porch
  [-2705.1, -3650.5, '20025410050-084004-3f2--01--2', { hip: [7.1, 11.1, 1] }], // 3916 N Hamilton: dormer, white columns, white lattice under porch
  [-2661.5, -3654.3, '10q28411650-024c-4-3f11-00--2', { gable: [7.4, 10.5, 2] }], // 3919 N Hamilton: double gable, arched porch gable, stone base
  [-2708, -3660.4, '30d27000021-18-4-4-3f0--00--4'], // 3920 N Hamilton
  [-2658.1, -3662.6, '2002a0500120122404-3f0--00--4'], // 3921 N Hamilton: dark bracketed cornice, wide dark porch roof, lattice
  [-2708.3, -3670, '20036010000-183404-3fg--00--4'], // 3922 N Hamilton: carved pier tops, stone urns by the steps
  [-2659.6, -3671.9, '10k28410650-1220-4-3f04-00--4'], // 3925 N Hamilton: half round window in front gable, small dormer
  [-2708.2, -3678.7, '204280000122182d04-3f0--00--4'], // 3926 N Hamilton: dark shingled band at the top, stone base
  [-2659.8, -3679.6, '10o29410650-1224-4-3f04-00--4'], // 3927 N Hamilton: red roof, half round gable window, small dormer
  [-2707.3, -3689.8, '10k16401650-08-0-4-3f01-00--1'], // 3930 N Hamilton
  [-2658.8, -3689.8, '30d28000021-1224-4-3f0--00--4'], // 3931 N Hamilton
  [-2709.3, -3697.3, '20127300021-183004-3f0--00--4'], // 3932 N Hamilton: all dark, wide porch
  [-2661.1, -3699.2, '10t28402650-082c-4-3f10e00--2'], // 3933 N Hamilton: pale stone base and porch piers, brown door
  [-2708.9, -3706.2, '201284100122181404-3f0--00--4'], // 3934 N Hamilton: double white cornice, new pale steps
  [-2661.7, -3710.2, '10k-9410650-3240-4-3f0--00--3'], // 3937 N Hamilton: turret dormer, light brown roof, unpainted wooden porch
  [-2709.6, -3715.5, '206370000122182004-3f0--00--4'], // 3938 N Hamilton: porch with round columns
  [-2661.4, -3718.1, '10j-8400650-3240-4-3f0-020--3'], // 3939 N Hamilton: turret dormer with pointed roof, red door
  [-2709.3, -3727.3, '20529010021-12300c-3f0-000--4'], // 3942 N Hamilton: porch gable, two dark red doors, dark red parapet
  [-2660.4, -3727.6, '10n28410650-1220-4-3f01-00--4'], // 3943 N Hamilton: shingled gable, white stairs
  [-2666.2, -3745.2, '20725011540-050404-3f0-d00--5'], // 3945-3953 N Hamilton: long front, black arched door, small round parapet pieces
  [-2705.5, -3503.4, '10j28502650-2824-4-3f0--00--2', { hip: [7.6, 10.5, 178] }], // 3834 N Hamilton Ave: black panelled bay on white boards
  [-2656.7, -3624.7, '20017410250-140004-3f04-00--3', { gable: [4.8, 9.5, 1] }], // 3909 N Hamilton Ave: fan window in shingled gable, small round windows, skirt roof
  [-1887.5, -3142.7, '20135010021-180404-3f0--00--4'], // 3644 N Hermitage: stone door frame with arch, iron fence
  [-1886.4, -3158.3, '204353113302140c04-3f4--00--3'], // 3650 N Hermitage: rounded bay, arched stone door frame at ground level
  [-1884.3, -3173, '10q29412650-0244-4-3f10-00--2'], // 3654 N Hermitage: double gable, flower boxes on the porch rail
  [-1886.7, -3216.7, '10n28410650-1820-4-3f01-00--4'], // 3702 N Hermitage: blue gable top and blue porch trim
  [-1888.3, -3232, '10o28410650-1820-4-3f01-00--4'], // 3708 N Hermitage: low porch gable
  [-1890, -3239.4, '10r28502650-0240-4-3f10-00--2'], // 3710 N Hermitage: reddish wooden stairs and entrance
  [-1889.3, -3261.6, '20027010021-182404-3f0--00--4'], // 3718 N Hermitage: dark iron fence
  [-1889, -3278.9, '10k19411650-0844-4-3f01-00--1'], // 3724 N Hermitage: carved ornament in the gable, scalloped porch edge
  [-1889.3, -3285.3, '20028002250-084004-3f10-00--2'], // 3726 N Hermitage: half round window over group, stone porch columns
  [-1888.8, -3293.6, '10j1a410650-1804-4-3f01-10--1', { gable: [5.9, 9.6, 1] }], // 3728 N Hermitage: green wooden stairs and porch rail
  [-1908.6, -3323.4, '10j22410650-0--0-4-3f21-00--3'], // 3738 N Hermitage
  [-1842.2, -3210, '206270110210020104-3f00-10--3', { high: 7.601 }], // 3701 N Hermitage Ave: iron fence, stone band under the slate roof
  [-2529.3, -1998, '10u22415650-0--0-4-3801-00--2'], // 3107 N Hoyne: red-brown roof, white window frames
  [-2551.7, -3010.9, '20037010000-0--404-3f2--00--2', { round: true }], // 3601-3609 N Hoyne: end of a corner apartment house, ribbed brick at base
  [-2595.1, -3039.3, '20127300021-182c04-3f0--00--4'], // 3614 N Hoyne: white wooden porch rails, stone base
  [-2550, -3042.9, '10j28410650-1224-4-3f01-00--4'], // 3615 N Hoyne: recessed upper porch at left, white lattice, brick base
  [-2594.5, -3049, '20137010000-182c04-3f0--00--4'], // 3618 N Hoyne: flagpole in the garden, stone base
  [-2593.1, -3060.3, '10q-7410650-1840-4-3f0--00--3'], // 3620 N Hoyne: steep small gable over the upper bay
  [-2549.2, -3061.6, '10j18412650-0244-4-3f01-00--1', { gable: [4.5, 8.7, 1] }], // 3621 N Hoyne: brick base, white stairs, scalloped shingles in the gable top
  [-2595.1, -3069.3, '10s28410650-1824-4-3f04-00--4'], // 3624 N Hoyne: arched window in the gable, white stairs
  [-2549.7, -3070.1, '10n28410650-1450-4-3f01-00--4'], // 3625 N Hoyne: white balcony over the porch, porch swing, dark stairs
  [-2595.4, -3078.7, '10q28410650-1820-4-3f01200--4'], // 3626 N Hoyne: orange wooden door, white stairs
  [-2549.4, -3079.1, '10u28410650-1254-4-3f0--02--4'], // 3629 N Hoyne: white balcony across the whole front, hipped dormer
  [-2594.9, -3088.9, '20418410550-084404-3f21-00--2'], // 3630 N Hoyne: white shingles in the gable, dark porch
  [-2550.1, -3089.2, '10j19400650-122c-4-3f01-20--3', { gable: [5.9, 10.1, 2] }], // 3631 N Hoyne: small gable over the porch, black window frames, stone porch base
  [-2595.8, -3096.6, '10v28411650-082c-4-3f10-00--2'], // 3632 N Hoyne: pale stone base, stone porch piers
  [-2550.3, -3099.8, '10v19411650-1424-4-3f01-20--1'], // 3633 N Hoyne: round vent in the gable, small gable over the porch
  [-2595.9, -3107, '10o28410650-1840-4-3f41-00--4'], // 3636 N Hoyne: white stairs
  [-2550.7, -3109.5, '10n17411650-0220-4-3f01-00--1'], // 3637 N Hoyne: sunburst in the porch gable, dark brown wooden stairs
  [-2596, -3116.5, '10n28410650-1850-4-3f01700--4', { gable: [7.1, 11.2, 1] }], // 3638 N Hoyne: blue door, white balcony across the front
  [-2550.6, -3118, '10n18412650-1224-4-3f01-a0--1', { gable: [4.9, 9.3, 1] }], // 3639 N Hoyne: gabled porch, glass blocks in basement, stone steps
  [-2595.6, -3125.1, '20021010050-182004-3f01-00--4'], // 3642 N Hoyne: green roof edge, clipped gable
  [-2552, -3127.3, '10m28110650-1220-4-3f01-00--4'], // 3643 N Hoyne: shingles in the gable, wide window in the gable
  [-2586.1, -3144.1, '20235711500-021404-3f0--00--5'], // 3648 N Hoyne: dark brick base, pale sided wing at the right
  [-2557.4, -3154.9, '20127310370-0--404-3f2--80--3'], // 3657-3659 N Hoyne: glass blocks in basement, large spruce in front
  [-2554.8, -3215.3, '20437012370-18-404-3f0--00--1', { round: true }], // 3703-3711 N Hoyne: raised parapet ends, small windows in the middle
  [-2591.6, -3227.6, '10m17410650-0540-4-3f01-00--2', { gable: [4.5, 9.2, 2] }], // 3710 N Hoyne: large gabled dormer, steep curved roof
  [-2589.8, -3313.6, '502--710030212-002-3f4--00--4'], // 3744 N Hoyne: painted corner house, turquoise corner door, dark base
  [-2595.4, -3362.2, '10u28412650-02-8-4-3f00-00--3'], // 3750 N Hoyne: double gable, pale stone base
  [-2556.9, -3415.2, '20237010021-0--504-3f2--00--2', { round: true }], // 3801-3809 N Hoyne: corner apartment house, striped brick on first floor, dark base
  [-2603.5, -3443.6, '20526000021-182004-3f0--00--4'], // 3814 N Hoyne: white porch columns, iron fence
  [-2553.4, -3444.9, '20024042050-122c04-3f00-00--3', { gable: [6.9, 9.8, 1] }], // 3815 N Hoyne: timber porch gable, craftsman brackets, stone base
  [-2602.6, -3455.7, '10j28410650-1820-4-3f01000--4', { gable: [7.9, 12.1, 1] }], // 3818 N Hoyne: red door, dark grey stairs
  [-2555.1, -3455.3, '10n29410650-1424-4-3f0--21--4', { hip: [7.6, 11.5, 1] }], // 3819 N Hoyne: small dormer, little gable over the porch, brick base
  [-2603.5, -3465.7, '30d27000021-1824-4-3f0--00--4', { high: 8.8 }], // 3822 N Hoyne: wooden frame on the roof, dark porch roof
  [-2553.5, -3468.2, '10j27405550-0840-4-3f11-00--2', { gable: [7.1, 11.2, 2] }], // 3823 N Hoyne: modern farmhouse, metal porch roof, concrete porch base
  [-2604, -3478.3, '20725101330-120404-3fh-e00--4'], // 3826 N Hoyne: battlement parapet over bay, brown wooden door
  [-2554.3, -3478.2, '10o19410650-1224-4-3f01-20--2'], // 3827 N Hoyne: gable over the porch, pink-edged stairs, lattice
  [-2553.7, -3487.7, '30e28000021-1224-4-3f0--00--4'], // 3829 N Hoyne: dark porch roof on round stone columns, porch swing
  [-2602.5, -3487.1, '10q27410650-1640-4-3f4--01--4', { hip: [7, 9.4, 2] }], // 3830 N Hoyne: dormer, very wide white porch
  [-2551.7, -3495.6, '10v28212550-0220-4-3f14-00--2'], // 3833 N Hoyne: arched window group in the gable, small dormer, paired columns
  [-2604, -3508.4, '30d2850002101841-5-3f40-00--4', { high: 8.801 }], // 3834 N Hoyne: small pointed spire, dark roof band
  [-2557.7, -3510, '20327000050-0--c04-3fa0-00--3'], // 3837 N Hoyne: three tall windows in a pale stone ground floor
  [-2603.7, -3516.5, '10r255056620082c-4-3f80-00--2', { high: 6.701 }], // 3838 N Hoyne: greystone ground floor under black upper floor, two pointed gables
  [-2554.6, -3518.8, '30e2900006001224-4-3f01-00--4', { high: 9.001 }], // 3841 N Hoyne: set-back mansard storey, green porch roof on stone columns
  [-2601.3, -3526, '10j28410650-0540-4-3f24-00--2'], // 3842 N Hoyne: barn shaped gable with half round window, balcony on porch
  [-2553.1, -3529.7, '10j23411650-0240-4-3f00-00--1'], // 3843 N Hoyne: porch roof across the front, row of small square windows
  [-2600.9, -3535.7, '10t28402650-0840-4-3f10-20--2'], // 3844 N Hoyne: dark porch gable over stairs, brown stone piers
  [-2557, -3542, '20028000050-050404-3f2--01--3', { hip: [7.9, 11, 1] }], // 3847 N Hoyne: stone door surround, small arched dormer, slate roof
  [-2601.4, -3544.1, '10v18412650-0540-4-3f04-00--1', { gable: [5.7, 10.6, 1] }], // 3848 N Hoyne: arched window in the gable, white porch posts
  [-2557.7, -3550.9, '20618411650-122404-3f01-00--1'], // 3851 N Hoyne: white shingles in the gable top, concrete porch, iron posts
  [-2605.8, -3561.9, '30d39000021-1824-4-3f0--00--4'], // 3854 N Hoyne: white porch posts, stairs with iron rail
  [-2555.4, -3563, '30e28000021-1224-4-3fg--00--4'], // 3855 N Hoyne: grey porch roof, iron stair rails
  [-2549.5, -3603, '200350120122053404-3f0--00--2', { round: true }], // 3901 N Hoyne: symmetrical flats, brick entry porch in the middle
  [-2556.9, -3617.3, '202295000120122404-3f0--00--4'], // 3905 N Hoyne: black cornice and porch, stone steps
  [-2601.7, -3617.4, '20025000050-054204-3f2--01--2', { hip: [7, 9.3, 1] }], // 3906 N Hoyne: small dormer, pale stone quoins, white columns, lattice under the porch
  [-2559, -3629.5, '10n18212650-1424-4-3f04-00--1', { gable: [4.9, 8.9, 2] }], // 3909 N Hoyne: arched window group in the gable, tall brick chimney
  [-2605.1, -3630, '10o28411550-0544-4-3f0--01--3', { hip: [9.5, 12.8, 1] }], // 3910 N Hoyne: wide dormer, transom windows, brick base, broad white porch
  [-2605.6, -3641.5, '10o27410650-1840-4-3f41-00--4'], // 3912 N Hoyne: gable over the bay, white railings, lattice under the porch
  [-2561.1, -3637.6, '10j27400650-0540-4-3f2--01--2', { hip: [7, 8.7, 1] }], // 3913 N Hoyne: small dormer with square window, white porch
  [-2561.8, -3646.5, '10t26211650-0540-4-3f04-00--2', { gable: [7, 10, 1] }], // 3915 N Hoyne: fan window in the gable, cream wooden porch
  [-2607.6, -3650.9, '30d27000021-18-1-4-3f0--00--4'], // 3916 N Hoyne: carved stone band between the floors, high hedge
  [-2557.4, -3655.1, '30d22000021-1220-4-3f0--00--4'], // 3919 N Hoyne: new porch of raw wood
  [-2606.7, -3662.2, '20029000550-020404-3f0--00--4', { hip: [8, 10.4, 2] }], // 3920 N Hoyne: stone door frame, tall brick chimney at the right
  [-2556.3, -3666.2, '20029000221-020404-3f0--10--4'], // 3921 N Hoyne: arched stone door frame, long narrow balcony
  [-2607.2, -3671.6, '10t26410650-3824-4-3f0--01--6'], // 3922 N Hoyne: corner turret with pointed roof, small gable at right, lattice
  [-2607.8, -3681.3, '200270100002184004-3f4--00--4'], // 3926 N Hoyne: white wooden porch across the front
  [-2560.8, -3684.8, '10k27410650-1240-4-3f4--01--4', { hip: [7.5, 11.3, 2] }], // 3929 N Hoyne: white dormer, trimmed hedges before the porch
  [-2559.4, -3694.5, '10t29410650-1424-4-3f04-20--4', { gable: [7.6, 11.4, 2] }], // 3931 N Hoyne: round window in the gable top, small gable over the porch
  [-2608.2, -3699.6, '202275000120181c04-3f8--00--4'], // 3932 N Hoyne: heavy black cornice with peaks, grey stone ground floor
  [-2604.9, -3707.9, '10q28410650-1840-4-3f4--00--4', { hip: [7.6, 10.4, 2] }], // 3934 N Hoyne: round window by the door, white porch railings
  [-2558.8, -3715.9, '30d29000070-1424-4-3f0--00--4'], // 3939 N Hoyne: small balcony on the white entry porch
  [-2558.1, -3727.3, '20329001050-05440c-3f0--00--4'], // 3941 N Hoyne: twin houses with two gables, two stairs side by side
  [-2609.3, -3727.8, '30d2a000030-1824-4-3f0--00--4'], // 3942 N Hoyne: rough stone, stepped parapet over the bay, pale wooden stairs
  [-2607.3, -3552.6, '30d29010030-1824-4-3f0--00--4'], // 3850 N Hoyne Ave: rough stone front, stepped parapet over the bay
  [-2555.6, -3674.2, '60p26502550-2214-4-3f00-00--2', { gable: [7.1, 9.2, 1] }], // 3925 N Hoyne Ave: tan brick around grey panelled bay, brown metal roof, iron fence
  [-2546.8, -3051.5, '20129010021-123404-3f0--80--4'], // 3619 N Hoyne Ave 2: glass block basement windows
  [-2780.4, -1579.9, '20212700500-0--000-1j2--00--2'], // 2820-2838 N Leavitt: low brick building behind a long grey concrete wall
  [-2773.9, -1735.5, '501--3---00-05-002-380--00---'], // 2954 N Leavitt: long low workshop wall almost without windows
  [-2769.4, -1749.2, '501--3-3500-05-002-380--00--3', { round: true, kind: 'industrial' }], // 2956-2958 N Leavitt: corner workshop, boarded windows, blank brick wall
  [-2791.6, -2872.1, '20125002050-080804-3f1--10--2'], // 3528 N Leavitt: pale stone frames round windows and door, white stone base
  [-2792, -2880.9, '20427000050-182504-3f01-00--4', { gable: [7.4, 9.5, 1] }], // 3530 N Leavitt: pale stone bands, small dark porch gable
  [-2745.2, -2880.4, '10v29110650-1224-4-3f04-00--4'], // 3531 N Leavitt: arched window in the gable, pale mint paint, concrete stairs
  [-2745.8, -2888.1, '20927401550-020c04-3f9--10--2', { hip: [7.4, 11.1, 2] }], // 3533 N Leavitt: black metal roof and canopy, pale stone ground floor
  [-2790.4, -2890.2, '10p27415650-0840-4-3f00-00--1'], // 3534 N Leavitt: low wide gable, white railing, lattice under the porch
  [-2792.2, -2899.2, '2012c010300-183504-3f0--00--4'], // 3536 N Leavitt: yellow brick bands, high wooden stairs
  [-2744.1, -2897.7, '20029000100-080505-3f0--10--4', { high: 9.1 }], // 3537 N Leavitt: french windows with small iron balconies, pale stone bands
  [-2791.9, -2907.2, '20123000050-080504-3f0--10--4', { hip: [6.8, 8.1, 3] }], // 3540 N Leavitt: pale stone bands, iron fence, dark roof edge
  [-2747.2, -2910.3, '20028010021-122404-3f0--00--4'], // 3541 N Leavitt: white round porch columns, brown stairs, lattice
  [-2792.2, -2917.4, '201273103302184404-3f4--00--4'], // 3542 N Leavitt: raised parapet with corner posts, dark red porch
  [-2741.6, -2918.8, '201270100---080004-3f2--10--3'], // 3543 N Leavitt: broad stone frames round the windows, iron fence
  [-2782.6, -2944.3, '5043-002370-05-002-3f0--00--2', { round: true }], // 3548-3550 N Leavitt: corner building, raised stone-capped piers on the parapet
  [-2788.3, -3000.6, '20129002121-020405-3f0--10--1', { high: 9.1 }], // 3602 N Leavitt: row house, small iron balcony over the door, pale base
  [-2788.6, -3011.6, '20129002121-020405-3f0--10--1', { high: 9.1 }], // 3606 N Leavitt: row house, small iron balcony over the door, pale base
  [-2788.6, -3017, '20129002121-080405-3fh--10--1', { high: 9.1 }], // 3608 N Leavitt: end row house, small iron balcony over the door
  [-2792.7, -3035.4, '20028710300-183404-3f0--20--4'], // 3614 N Leavitt: dark gable over the porch, corbelled brick at the top
  [-2749.2, -3036.4, '20128010000-125404-3f0--00--4'], // 3615 N Leavitt: dark red wooden balcony on the porch, red stairs
  [-2749.5, -3044.7, '20028010000-123404-3f0--80--4'], // 3617 N Leavitt: blue-grey porch gable with garland, glass block basement
  [-2749.6, -3052.4, '20129010000-123404-3f0--80--4'], // 3619 N Leavitt: white porch gable with scroll ornament, glass block basement
  [-2794.5, -3053.7, '20129000021-020404-3f2--10--3'], // 3622 N Leavitt: deep black cornice, stone door frame
  [-2749.6, -3067.2, '20717412550-1--504-3f01-00--1', { gable: [4.6, 7, 4] }], // 3625 N Leavitt: bungalow with gambrel roof, striped awnings, flower box, arched basement window
  [-2793.7, -3072.2, '20028010300-18340c-3f0--00--4'], // 3626 N Leavitt: porch gable with scroll ornament
  [-2751, -3075.4, '10l2a411650-0224-4-3f04-00--2'], // 3629 N Leavitt: half-round gable window, porch roof across the front
  [-2794, -3082.7, '20127310300-183404-3f0--00--4'], // 3630 N Leavitt: large bush before the porch, corbelled brick at the top
  [-2753.1, -3082.9, '10j17410650-12-c-4-3f81-00--1', { gable: [4.5, 7.8, 1] }], // 3631 N Leavitt: fieldstone ground floor, framed window in the gable
  [-2794.1, -3091.6, '20527100000-182404-3f0--00--4'], // 3632 N Leavitt: grey square porch posts, toothed brick at the top
  [-2750.4, -3089.2, '204270115---12-404-3fh--00--3'], // 3633 N Leavitt: patterned brown brick, polygonal bay
  [-2795.7, -3100.8, '20127010000-183404-3f0--00--4'], // 3636 N Leavitt: red porch gable with scroll ornament
  [-2749.7, -3105.5, '20427000000222-404-3f4--00--2'], // 3637 N Leavitt: modern, black metal bay, pale stone panel at right
  [-2794.7, -3110.1, '20928410000-18340c-3f0--80--4'], // 3638 N Leavitt: white porch gable with scroll ornament, glass block basement
  [-2750.6, -3115.1, '20025012500-080404-3fh--00--1'], // 3641 N Leavitt: small stone gable over the door, arched basement window
  [-2794.8, -3119, '20127010000-183504-3f0--00--4'], // 3642 N Leavitt: toothed brick frieze, pale stone band
  [-2751.2, -3123.9, '20616011550-083404-3f0--01--1', { hip: [4.5, 7.8, 2] }], // 3643-3645 N Leavitt: bungalow with dormer, wide brown stairs between brick piers
  [-2795.1, -3128.3, '20128310300-18640c-3f0--80-04'], // 3644 N Leavitt: red metal awning on thin white posts, glass block basement
  [-2750.3, -3135.7, '10j2a5005---0214-5-3f0--00--4', { high: 9 }], // 3647 N Leavitt: modern, dark grey brick base, white stairs, black canopy
  [-2796.2, -3137.3, '20127000000-183504-3f0--00--4'], // 3648 N Leavitt: ornate porch gable, pale stone bands
  [-2797.6, -3146, '20527000000-183404-3f0--00--4'], // 3650 N Leavitt: toothed brick frieze, dark metal porch roof
  [-2750.7, -3144, '10n19411650-0840-4-3f01-20--1'], // 3651 N Leavitt: small gable over the entry, broad white stairs
  [-2751.2, -3154.5, '200290000---183404-3f0--00--4'], // 3653 N Leavitt: porch gable with gold scroll ornament, brick stair walls
  [-2796.9, -3155.6, '20029010000-183404-3f0--00--4'], // 3654 N Leavitt: white porch beam, wide concrete stairs
  [-2802.8, -3164.1, '20122300-00-05-004-3f0--00--5'], // 3656 N Leavitt: long low flats with banded brick, chimneys
  [-2747.9, -3166.4, '10m28412650-0544-4-3f00-00--2', { gable: [7.4, 10.5, 1] }], // 3657 N Leavitt: two gables with shingles, stone stairs, iron railings
  [-2802.4, -3193, '20025010521-050404-3f0--00--6'], // 3700 N Leavitt: long flats, banded brick, chimneys, stone door frame
  [-2798.1, -3203, '20028000000-181504-3f0--00--4'], // 3704 N Leavitt: black porch roof, pale stone bands
  [-2798.2, -3212, '20127000000-18600c-3f0--00-d4'], // 3706 N Leavitt: black metal canopy over two doors, clipped hedge
  [-2798.2, -3221.3, '20528000000-182404-3f0--00--4'], // 3710 N Leavitt: flat dark porch roof on pale columns, black stairs
  [-2797.8, -3229.1, '20127010000-183404-3f0-f00--4'], // 3712 N Leavitt: wooden doors, white porch beam
  [-2759.5, -3250.6, '20437002330-1--404-3f0--00--3', { round: true }], // 3715-3721 N Leavitt: corner block, tiled roof strips beside a raised bay
  [-2798.5, -3239.5, '20127000000-183504-3f0--00--4'], // 3716 N Leavitt: low porch gable, pale stone bands
  [-2798.4, -3259.3, '10u28410650-1240-4-3f41-00--4'], // 3720 N Leavitt: white bay under the gable, white porch railings
  [-2798.1, -3266.9, '20525001050-024004-3f10-00--2', { gable: [7, 10.6, 1] }], // 3724 N Leavitt: dark porch roof on tapered pale posts, tall arched window
  [-2798.2, -3276.4, '10o28410650-1824-4-3f01-00--4', { gable: [7.4, 10.8, 2] }], // 3728 N Leavitt: steep gable, dark wooden stairs, brick base
  [-2799, -3284, '20128010000-180504-3f0--00--4'], // 3730 N Leavitt: concrete stoop, pale stone bands
  [-2799.3, -3293, '20128010000-182404-3f0--00--4'], // 3734 N Leavitt: white round porch columns
  [-2798.1, -3302, '20727101500-050405-3f0--10--2', { high: 8.3 }], // 3736 N Leavitt: plain postwar flats with recessed upper balcony at right
  [-2797.6, -3321.8, '200-3412550-050404-3f0--91--1'], // 3742 N Leavitt: bungalow, wide dormer with three windows, glass block basement
  [-2761.9, -3323.9, '20228010050-126404-3f0--01--5', { hip: [7.5, 11.5, 1] }], // 3743 N Leavitt: gabled dormer over the bay, white stairs at the side
  [-2800, -3329.7, '20129010000-183404-3f0--20--4'], // 3744 N Leavitt: ornate white pediment over the porch
  [-2763.8, -3350.5, '5012-310521-08-00213f2--00-12'], // 3747-3753 N Leavitt: dark red awning over the corner door
  [-2799.9, -3340.1, '10o28410650-1624-4-3f01-00--4', { gable: [7.4, 11.4, 2] }], // 3748 N Leavitt: steep gable, white porch and stairs
  [-2799.9, -3348.9, '10o2a410650-1224-4-3f41-00--4'], // 3752 N Leavitt: orange shingles in the gable, high white stairs
  [-2798.1, -3356.6, '10q-2411550-0800-4-3f0-a00--1', { hip: [5.5, 6.8, 2] }], // 3754 N Leavitt: classical white door frame, small roof over the bay
  [-2802.1, -3404.1, '200297003122183404-3f0--00--4'], // 3804 N Leavitt: white porch beam, wide concrete stairs
  [-2802.2, -3414.5, '20129310300-182404-3f0--00--4'], // 3806 N Leavitt: white porch gable on white posts, blue stairs
  [-2802.5, -3424, '10w27410650-1824-4-3f0--01--4', { hip: [7.5, 11.1, 1] }], // 3810 N Leavitt: wide dormer, small porch roof at right
  [-2804.5, -3432.4, '20023000050-020804-3f04-00--4'], // 3812 N Leavitt: arched ground floor openings, half-round window in gable, stone base
  [-2755.3, -3437.6, '30e28000021-1424-4-3f0--00--4'], // 3815 N Leavitt: black wooden porch with gable
  [-2802.7, -3442.3, '10p28100650-1840-4-3f4--01--4', { hip: [7.6, 11.3, 2] }], // 3816 N Leavitt: wide dormer, grey wooden porch with lattice
  [-2757.1, -3446.5, '30e29500021-1224-4-3f0--00--4'], // 3817 N Leavitt: black cornice, black porch
  [-2802.9, -3451.2, '10k27410650-1820-4-3f04-00--4'], // 3818 N Leavitt: arched window group in the gable, porch gable with ornament
  [-2756.3, -3455.2, '30e28000021-122c-4-3f0--00--4'], // 3819 N Leavitt: dark green porch posts, stone porch base
  [-2803.1, -3460.6, '10p27410650-1840-4-3f4--01--4', { hip: [7.8, 11.4, 1] }], // 3822 N Leavitt: dormer with two windows, low iron fence
  [-2756.4, -3464.2, '30e28000021-1220-4-3f0--00--4'], // 3823 N Leavitt: black porch and dark stairs
  [-2803.2, -3468.5, '20127010000-182404-3f0--00--4'], // 3824 N Leavitt: white square porch posts, dark stairs, lattice
  [-2756.4, -3472.8, '30e29000050-1224-4-3f0--20--4'], // 3827 N Leavitt: pointed stone gable with finial, black porch roof on stone columns
  [-2803.4, -3478.9, '10w24410650-1840-4-3f44-00--4'], // 3828 N Leavitt: arched gable window, white porch with high railing
  [-2757, -3481.6, '30e28000050-1224-4-3f0--20--4'], // 3829 N Leavitt: small pointed stone gable with finial, black porch
  [-2804.2, -3486.3, '20039010000-183404-3f0--00--4'], // 3830 N Leavitt: heavy brick porch with parapet, stone caps
  [-2757.2, -3490.7, '30e27000021-1424-4-3f0--00--4'], // 3831 N Leavitt: white porch posts, low stone peak over the bay
  [-2804.4, -3497, '20038010000-123404-3f0--00--4'], // 3832 N Leavitt: heavy brick porch with parapet
  [-2757.3, -3499.1, '30e27000021-1220-4-3f0--00--4'], // 3835 N Leavitt: blue stairs, black porch, round bush before the bay
  [-2804.6, -3506.1, '20129300000-182c04-3f0--00--4'], // 3836 N Leavitt: dark grey wooden porch, pale stone base, keystones
  [-2757.5, -3509.7, '20725102540-080404-3fh--00--1'], // 3837 N Leavitt: two curved parapets, set-back entry wing, arched basement window
  [-2804.7, -3515, '20028010050-183404-3f0--00--4'], // 3840 N Leavitt: arched ornament in the parapet over the bay, iron fence
  [-2802.9, -3525.2, '201270125302220004-3fl--00--2'], // 3842 N Leavitt: small roof over the upper window group
  [-2758.3, -3526.1, '10j25410650-0540-4-3f21-00--2'], // 3843 N Leavitt: broad white porch with low gable
  [-2805.4, -3532.1, '202280100122181404-3f0--00--4'], // 3846 N Leavitt: pointed stone gable over the bay, dark red brick base
  [-2759, -3535, '10o28402650-022c-4-3f11-00--2'], // 3847 N Leavitt: board-and-batten gable, pale stone base, tall chimney
  [-2803.4, -3541.2, '2052a0000600020405-3f21-10--3', { high: 8.101 }], // 3848 N Leavitt: pointed gable at right with arched window, arched dormers
  [-2758.4, -3543.8, '20028010000-122404-3f0--00--4'], // 3849 N Leavitt: toothed brick frieze, dark blue-grey stairs
  [-2802.8, -3552.5, '10q27410650-0540-4-3f2--01--3', { hip: [7, 9.5, 1] }], // 3850 N Leavitt: small dormer, stairs turned sideways, white lattice
  [-2758, -3552.9, '20028412021-280404-3f0-f10--1'], // 3851 N Leavitt: white framed window groups, wide wooden door
  [-2761.2, -3561.1, '20013412550-050004-3f0--11--1', { hip: [4, 6.5, 1] }], // 3853 N Leavitt: bungalow with dormer, brown roof
  [-2812.6, -3566.7, '40535012570-240404-3f0--00--2', { round: true }], // 3854-3858 N Leavitt: recessed middle with stair windows, ornate parapet gables
  [-2757.9, -3570.5, '20029710321-182404-3f0--00--4'], // 3857 N Leavitt: white porch beam, ornate brick frieze, iron fence
  [-2754.1, -3600, '20229001050-05400c-3f0--00--4', { round: true }], // 3901 N Leavitt: twin houses with two gables, two stairs, white columns
  [-2759.5, -3622.8, '20029010030-080c04-3f0--00--4'], // 3909 N Leavitt: pale stone base, stone stair walls
  [-2759.8, -3632, '10q28410650-1224-4-3f01-20--4', { gable: [7.4, 11.2, 1] }], // 3911 N Leavitt: small porch gable, white stairs and corner boards
  [-2758.6, -3641, '20029000021-12-504-3f0--00--4'], // 3915 N Leavitt: dark stairs, pale stone bands
  [-2760.3, -3651.6, '20929410550-054004-3f0--01--4'], // 3917 N Leavitt: wide dark porch roof on white columns, dormer
  [-2759.5, -3661, '20029010021-121404-3f0--80--4'], // 3921 N Leavitt: sloping dark roof over the entry, glass block basement
  [-2760.7, -3670.8, '10k19411650-0520-4-3f01-00--1'], // 3925 N Leavitt: shingles in the gable top, white stairs
  [-2762, -3679.5, '10m25410650-0550-4-3f21-00--2'], // 3927 N Leavitt: white balcony across the whole front
  [-2762.2, -3690.5, '10o18411650-1420-4-3f01-20--1'], // 3931 N Leavitt: small porch gable, iron railings, concrete stairs
  [-2762.1, -3706.7, '10k27410650-1440-4-3f41-00--4', { gable: [7, 11, 2] }], // 3937 N Leavitt: orange wooden porch railing, shingled gable top, lattice
  [-2763, -3716.2, '10q29410650-0540-4-3f21-00--2'], // 3939 N Leavitt: pale gable, white porch with black railings
  [-2760.4, -3725.4, '20229500021-122c04-3f0--80--4'], // 3943 N Leavitt: round bay, scrolled iron porch posts, glass blocks in stone base
  [-2795.3, -3046, '10j29500550-0814-4-3f00-00--4', { gable: [7.4, 10.2, 177] }], // 3618 N Leavitt St: white gable with side wing, black windows, iron fence
  [-2747.8, -3061, '10p29402650-221c-4-3f00-00--1', { gable: [7.2, 8.5, 2] }], // 3623 N Leavitt St: tall glazed bay under a gable, limestone base, flat black canopy
  [-2797, -3063.9, '20126010021-182104-3f0--00--4'], // 3624 N Leavitt St: pale stone band above the upper windows
  [-2755.3, -3517.2, '20129010021-122404-3f0--00--4'], // 3839 N Leavitt St: white panelled porch posts, green porch floor, white wooden stairs
  [-2758.8, -3697.1, '60r27501550-282c-4-3f0--00--3', { hip: [7.4, 9.2, 1] }], // 3933 N Leavitt St: black panelled front beside white boards, pale stone base, iron fence
  [-2792.8, -2862.4, '60j29501550-0814-4-3f10-00--2', { gable: [7.6, 9.9, 179] }], // 3524 N Leavitt St 2: smooth white gable, corner window at right, iron fence
  [-2157.6, -3252.2, '20012700-00-02-000-3gg--00--3'], // 3726 N Lincoln Ave: low brick building behind large trees
  [-2967.8, -1736.6, '10u224--650-0820-4-3801-00---', { gable: [8.8, 12.5, 2] }], // 2956 N Oakley: steep small porch gable with white timbers
  [-2967.7, -1759.4, '200274116---0--4-4-380--00--2', { upper: 0x8f9190 }], // 2962 N Oakley: red brick ground floor under grey siding, iron fence
  [-2968.2, -1767, '10j17411650-1--4-4-3801-00--1'], // 2966 N Oakley: small oriel with its own roof, dormer at the side, iron fence
  [-2922.4, -1774.1, '10v28410650-3210-4-3800-00--4'], // 3001 N Oakley: corner turret full of windows, white shingles above
  [-2922.9, -1781.8, '10j27412650-0810-4-3810700--2'], // 3003 N Oakley: tall window wall over two floors, blue door, white terrace
  [-2922.8, -1789.4, '10k274--550-0220-4-3800-00---'], // 3005 N Oakley: two-storey window of many panes, white side stairs
  [-2970.9, -1811.1, '10y18411650-0800-4-3801-00--1', { gable: [5.6, 9.6, 1] }], // 3012 N Oakley: entry box at right, blue stairs, green metal awning over basement
  [-2927.8, -1805.3, '20b224--50031--004-384--00---'], // 3013 N Oakley: bowed steel and glass bay in a white front
  [-2969.6, -1819.4, '10y18310650-0-54-4-3801-00---', { gable: [4.9, 8.3, 1] }], // 3016 N Oakley: red wooden porch and balcony with outside stairs, iron fence
  [-2927.3, -1820.3, '10n38411650-0214-4-3811-00--2', { gable: [9.8, 12.4, 1] }], // 3017 N Oakley: tall plain front with small windows, white stairs
  [-2972.3, -1828.9, '10j18505650-1824-4-3804000--1', { gable: [5.3, 9.5, 1] }], // 3018 N Oakley: large arched gable window, red door, iron fence
  [-2924.8, -1835.4, '10q18415650-0224-4-3801-20--1', { gable: [6, 9.7, 1] }], // 3021 N Oakley: steep small gable over the door, white strips in the gable
  [-2969.3, -1837, '10j254--550-0864-4-3800a00---', { gable: [6.9, 8.8, 179] }], // 3022 N Oakley: ledge with small roof over the lower windows
  [-2929.4, -1843.3, '10q27210650-1205-c-3804010--4'], // 3023 N Oakley: arched gable window, two red doors, tan shingle band
  [-2971, -1847.3, '10j18401550-0540-4-3801-00--1', { gable: [4.7, 8.6, 1] }], // 3024 N Oakley: white porch on posts, low iron fence
  [-2929.1, -1851.5, '10p18411650-1224-4-3801-00--1'], // 3025 N Oakley: cottage with shutters at the gable window, iron fence
  [-2933.4, -1860.3, '10u-7412650-0524-4-380--00--3'], // 3029 N Oakley: two small dormers and a large one with a fan window
  [-2976.1, -1899.7, '200360120502240404-384--00--4'], // 3044 N Oakley: two low gables, arched ground floor windows, iron balconies on top floor
  [-2976.4, -1915, '20037002050-050c04-380--10--3'], // 3046-3048 N Oakley: arched ground floor windows, low gables, stone base
  [-2972.3, -1927, '10n16411650-1810-4-3801-00--1', { gable: [4.7, 8.9, 180] }], // 3050 N Oakley: white scalloped shingles in the gable top, porch roof across
  [-2975.9, -1934.7, '20232715500-0-5004-380--00--1'], // 3052 N Oakley: deep brick balconies with iron rails, jutting top
  [-2976, -1944.5, '204420---00-0-5104-380--00---'], // 3054-3056 N Oakley: corner balconies, striped brick at base
  [-2925.2, -1981.1, '204124-1550-0--004-380--00---', { hip: [5.5, 6.8, 1] }], // 3103 N Oakley: white gutter and downpipe, iron fence round the lawn
  [-2927.3, -1990.6, '30g13412550-0220-4-3800-20--1'], // 3105 N Oakley: rough pale stone front, red gable over the porch
  [-2949.6, -3052.1, '20128010000-123404-3f0--00--4'], // 3621 N Oakley: hipped white porch roof, wooden stairs
  [-2951, -3061.3, '20128010000-12340c-3f0--00--4'], // 3625 N Oakley: two doors, brown wooden stairs
  [-2994.8, -3069.7, '20027700370-186404-3f0--00-04'], // 3626 N Oakley: red awning, raised parapet posts, brick stair walls
  [-2951.4, -3070.7, '20229010000-12340c-3f0--80--4'], // 3627 N Oakley: grey painted wooden stairs, glass block basement window
  [-2996.4, -3077.6, '20028010000-183404-3f0--40--4'], // 3630 N Oakley: iron balcony rail on the porch roof, wide concrete stairs
  [-2951.5, -3079.6, '20129010000-12340c-3f0--00--4'], // 3631 N Oakley: white porch gable, grey stairs, iron railings
  [-2996.4, -3086.8, '20128000000-182404-3f0--00--4'], // 3632 N Oakley: cream wooden porch with low gable
  [-2951.8, -3088.5, '20129010000-12240c-3f0--00--4'], // 3633 N Oakley: white porch roof, grey stairs with red railings
  [-2996.7, -3095.6, '20128000000-183404-3f0--00--4'], // 3636 N Oakley: dark metal porch roof, iron fence
  [-2950.9, -3097.8, '30d28010521-1234-4-3f0--00--4'], // 3637 N Oakley: rough stone porch piers, white porch gable, brown stairs
  [-2995.9, -3106.1, '20128010000-18340c-3f0--00--4'], // 3638 N Oakley: white porch beam, toothed brick frieze
  [-2950.4, -3107.3, '20128000000-12340c-3f0--00--4'], // 3639 N Oakley: black wooden stairs, wide dark porch roof
  [-2995.9, -3113.7, '20128000000-183404-3f0--00--4'], // 3642 N Oakley: brick stair walls with stone caps
  [-2951.2, -3116.1, '30c28200521-1234-4-3f0--00--4'], // 3643 N Oakley: pale stone porch with a gable, iron fence
  [-2995.9, -3124.5, '20128000000-18640c-3f0--00--4'], // 3644 N Oakley: dark awning over two doors, iron railings
  [-2951.4, -3125.2, '20227010000-122404-3f0--80--4'], // 3645 N Oakley: glass block basement windows, brick arches under the parapet
  [-2997.2, -3132.2, '20b28300000-182504-3f0--00--4'], // 3648 N Oakley: white painted brick with brown stone bands, black porch roof
  [-2951.6, -3134.2, '20028000000-123504-3f0--00--4'], // 3649 N Oakley: wide porch on brick piers, two pale stone bands
  [-2997.7, -3141.5, '20127010000-183004-3f0--40--4'], // 3650 N Oakley: balcony with railing on the porch roof
  [-2952.9, -3143.7, '20228000000-122404-3f0-200--4'], // 3651 N Oakley: black wooden stairs and porch, orange wood door
  [-2997.3, -3153.4, '20025002330-020404-3fh--00--1'], // 3654 N Oakley: entrance wing on the left set back, low iron fence
  [-2951.8, -3152.7, '20028010100-12240c-3f0--20--4'], // 3655 N Oakley: white gabled porch, pale keystones, concrete stairs
  [-2947.6, -3163.3, '20125010000-050404-3f0--00--8'], // 3657 N Oakley: long corner apartment house, stair window over the door
  [-2947.8, -3192, '20125011000-050404-3f0--00--5'], // 3701 N Oakley: long corner apartment house, chimneys along the roof
  [-2952.9, -3199.8, '20227000000-126404-3f0--00--4'], // 3703 N Oakley: dark curved canopy on iron posts
  [-2953.1, -3209.1, '20227010000-126404-3f0--80-e4'], // 3707 N Oakley: glass block window over the door, brown metal canopy
  [-2954.4, -3227.2, '20727012340-0--404-3f0--80--1'], // 3715 N Oakley: curved parapet, arched glass block basement window
  [-2953.8, -3237.6, '20128000000-123004-3f0--00--4'], // 3717 N Oakley: cream porch gable on brick piers
  [-2954.7, -3245.3, '20527002340-0--414-3f0--00--1'], // 3719 N Oakley: stone diamonds between floors, arched basement window
  [-2954, -3263.6, '20229000030-123404-3f0--00--4'], // 3725 N Oakley: white stair wall, black porch roof
  [-2954.6, -3274.3, '20731002340-080004-3fh--00--1'], // 3729 N Oakley: set back top floor behind an old curved parapet
  [-2954.3, -3282, '20429005050-021404-3f1-d00--2'], // 3731 N Oakley: roof curves over an arched window, curved black door hood
  [-2955.7, -3291.2, '20128010000-12240c-3f0-200--4'], // 3733 N Oakley: two orange wood doors, concrete stairs, iron rails
  [-2954.7, -3300.7, '20227000000-12340c-3f0-000--4'], // 3737 N Oakley: black porch roof, brick stair walls, one red door
  [-2955.7, -3310, '20228000000-123404-3f0--00--4'], // 3741 N Oakley: black porch roof and cornice line, iron fence
  [-2956.4, -3318.7, '20228000000-123404-3f0--00--4'], // 3743 N Oakley: brown wooden stairs, dark porch roof
  [-2956.7, -3326.5, '20127000000-122404-3f0--00--4'], // 3745 N Oakley: white round porch columns, grey concrete stairs
  [-2956.7, -3337.3, '20127000000-123404-3f0--00--4'], // 3749 N Oakley: dark red wooden stairs, dark green porch gable
  [-2955.7, -3346.2, '10o28401550-222c-4-3f0--00--3', { hip: [8.3, 9.8, 2] }], // 3751 N Oakley: white panelled window wall, pale stone base, iron fence
  [-2955.9, -3355.3, '20127010000-126404-3f0--00-04'], // 3755 N Oakley: red metal awning over the porch
  [-2952.7, -3365.2, '20125010000-050404-3f0--00--8'], // 3757 N Oakley: long corner apartment house, stair window over the door
  [-3005.4, -3393.3, '20125011330-020404-3fh--10--3'], // 3800 N Oakley: arched stone door surround in a lower left wing
  [-2952.9, -3394.7, '20125010000-050404-3f0--00--7'], // 3801 N Oakley: long corner apartment house, three chimneys
  [-2957, -3401.9, '20028000000-123404-3f0--00--4'], // 3803 N Oakley: brick arches under the parapet, stairs with stone capped walls
  [-3003, -3401.7, '20027710330-182404-3f0--00--4'], // 3804 N Oakley: small narrow window over the porch
  [-3004.9, -3410.9, '10y28501550-2214-4-3f00-00--2'], // 3806 N Oakley: warm wood gable beside a grey brick entrance part
  [-2956.9, -3410.3, '10t28411650-082c-4-3f10-00--2'], // 3807 N Oakley: pale stone base, small white porch gable
  [-2956.3, -3421.3, '10v29212650-0244-4-3f10-00--2'], // 3809 N Oakley: two gables with green shingles, red brown stairs
  [-3005.2, -3420.1, '10q27412650-0824-4-3f00-00--1'], // 3810 N Oakley: white panelled ground floor under dark shingles, small porch gable
  [-2957.4, -3430.1, '20128310330-123404-3f0--80--4'], // 3813 N Oakley: battlements over the bay, glass blocks in basement
  [-2959, -3437.9, '20021002330-020004-3fh--00--1'], // 3815 N Oakley: entrance wing on the left set back, stone inlays
  [-3003.9, -3437.3, '20128300000-185404-3f0--00--4'], // 3816 N Oakley: brick balcony over the entrance porch
  [-3002.4, -3446, '201-2412350-080c04-3f1--10--2', { hip: [6.3, 7.6, 180] }], // 3818 N Oakley: pale stone base, entrance part set back at right
  [-2957.3, -3448.1, '20029300021-123404-3f0--00--4'], // 3819 N Oakley: black metal porch roof over a brick porch
  [-3004.3, -3456.4, '10p28210650-1824-4-3f01-00--4'], // 3822 N Oakley: gambrel gable with green shingles
  [-2958.5, -3455.8, '20225012330-020404-3fh--80--1'], // 3823 N Oakley: stepped entrance wing at left, glass block basement window
  [-3006, -3464.3, '20027300000-18340c-3f0--00--4'], // 3824 N Oakley: wide porch with a shingled roof on brick piers
  [-3003.3, -3475, '10q2c412650-2224-4-3f00-00--2', { gable: [7.6, 10.3, 2] }], // 3828 N Oakley: oval window over the entrance, stone stair walls
  [-2960.5, -3476, '10j28410650-1220-c-3f01f00--4'], // 3829 N Oakley: two wooden doors, green shingled porch roof
  [-3007, -3483.4, '10j29411650-0240-4-3f11-00--2'], // 3830 N Oakley: white full porch, brown shingles in the gable
  [-2957.8, -3484.4, '20128010021-122404-3f0--80--4'], // 3831 N Oakley: porch on thin iron posts, glass block basement windows
  [-2958.3, -3494, '30c29200521-1224-4-3f0--00--4'], // 3833 N Oakley: modern black porch and black stairs before pale stone
  [-3003.7, -3493.3, '20127300000-18140c-3f0--00--4'], // 3834 N Oakley: black metal porch roof
  [-3004.6, -3502.2, '10o17412650-1824-4-3f01-20--1'], // 3836 N Oakley: small cottage with a gabled white porch
  [-2960.5, -3503, '20412412350-050004-3f0--12--1'], // 3837 N Oakley: bungalow with a hipped dormer, white stone inlays
  [-3003.4, -3513, '2012a011050-022404-3f10-00--2'], // 3840 N Oakley: two stepped gables, low entrance roof at left
  [-2958.5, -3510.6, '20129000000-123404-3f0--00--4'], // 3841 N Oakley: dark porch roof, concrete stairs with black railing
  [-3005.6, -3520.6, '20228005500-021404-3f1--00--2'], // 3844 N Oakley: modern front with tall framed windows
  [-2962.1, -3530.3, '20128002050-022404-3f1--00--2', { hip: [9.1, 11.2, 2] }], // 3845 N Oakley: stone porch columns, stone framed window groups
  [-3005.7, -3530.4, '20q270000210122404-3f00-00--4', { high: 7.001 }], // 3846 N Oakley: slate roof with a pointed cap over the bay
  [-3006.1, -3538.1, '20028000030-183404-3f0--00--4'], // 3848 N Oakley: pale dentil cornice under a stepped parapet
  [-2959.3, -3539.8, '20723012550-080404-3f0--80--1'], // 3849 N Oakley: three narrow glass block windows stepping down over the door
  [-2960, -3548.7, '10v28212650-0844-4-3f10-00--2'], // 3851 N Oakley: green front, full porch on pale stone piers
  [-3006, -3547.1, '20429002050-022c04-3f11-00--2'], // 3852 N Oakley: steep brick gable over a pale stone base
  [-3007, -3557.2, '20128000040-183404-3f0--00--4'], // 3854 N Oakley: white wooden stair rails, pale thin stone lines
  [-3013.6, -3566.5, '501--010040-02-002-3f2--00--3'], // 3856 N Oakley: corner shop, pale wooden shopfront, rounded corner with raised gable
  [-2960, -3558, '20b25500530-021404-3f2--00--2'], // 3857 N Oakley: white painted, black hood over the door, very wide window
  [-2957.4, -3567.8, '20716412350-0--404-3f0--01--1', { hip: [4.4, 7.5, 1] }], // 3859 N Oakley: yellow bungalow with a gabled dormer
  [-2952.6, -3595.9, '200277---70-0--404-3f0--00---'], // 3901 N Oakley: corner building, large pine in front
  [-3012.1, -3602.3, '10q26412650-0840-4-3f0--00--1', { hip: [6.8, 8.7, 2] }], // 3902 N Oakley: white wooden stairs at the right
  [-2962.3, -3611.5, '20429003350-082404-3f00-00--4', { gable: [7.6, 11.1, 2] }], // 3905 N Oakley: green trimmed gable, pale stone porch columns
  [-3005.8, -3621.5, '10t19410650-1820-4-3f01-00--2', { gable: [5.1, 9, 2] }], // 3908 N Oakley: dark blue gable, white porch and stair rails
  [-2961.1, -3621.4, '20238010000-122004-3f0--00--4'], // 3909 N Oakley: dark metal porch roof, concrete stairs
  [-3007.5, -3629.1, '10w28200650-1824-4-3f01-20--4'], // 3912 N Oakley: green gable with cream brackets, small pediment on the porch
  [-2963.6, -3631.4, '10o28410650-1220-c-3f01000--4', { gable: [7.6, 11.2, 2] }], // 3913 N Oakley: two dark red doors, hipped porch roof, white rails
  [-3009.1, -3636.8, '20129010000-183004-3f0--00--4'], // 3914 N Oakley: brick stair walls, wide porch on brick piers
  [-2962.4, -3639.9, '10o28500550-122c-4-3f01-00--4'], // 3915 N Oakley: white stucco bay, pale stone base, black gable edges
  [-3008.6, -3647.3, '10k27410650-1840-4-3f4--02--4', { hip: [7, 10.7, 1] }], // 3918 N Oakley: hip dormer, white full porch on a brick base
  [-2963, -3649.3, '20129010040-123404-3f0--00--4'], // 3919 N Oakley: pale green porch beam, high concrete stairs
  [-2963, -3658.5, '20028010000-122404-3f0--00--4'], // 3921 N Oakley: white porch with a small ornate gable on brick piers
  [-3008.3, -3656.3, '10p28410650-1824-4-3f01-00--4'], // 3922 N Oakley: white wooden porch and stairs
  [-3008.4, -3665.5, '10p28210650-1824-4-3f01-00--4', { gable: [7.4, 11.2, 1] }], // 3924 N Oakley: shingled skirt between the bay floors, white stairs
  [-2963.6, -3667.7, '10y27210650-1220-4-3f01-00--4'], // 3925 N Oakley: brown shingled gable, red stairs, red porch roof
  [-3007, -3674.7, '10v27210650-1840-4-3f41-00--4'], // 3926 N Oakley: full porch behind large bushes
  [-2962.6, -3676.5, '20123412350-080404-3f1--00--2', { hip: [6.7, 8, 180] }], // 3927 N Oakley: green tiled roof, entrance wing at right with tiny window
  [-2962.5, -3683.6, '20025032340-020414-3fh--10--2'], // 3931 N Oakley: stone shield between floors, arched stone door surround
  [-3009.6, -3693.5, '10o28401550-082c-4-3f0--00--3'], // 3932 N Oakley: small flat dormer, pale stone base, black railings
  [-2962.4, -3692.4, '10t28412650-082c-4-3f10-00--2', { gable: [7.4, 10, 2] }], // 3933 N Oakley: cream shingled gable, small dormer, pale stone base
  [-3009, -3702.3, '10y28410650-1824-4-3f01-00--4', { gable: [7.1, 11.2, 1] }], // 3936 N Oakley: white corner boards on the bay, dark porch roof
  [-2962.6, -3703.1, '20429000000-084404-3f0--00--4'], // 3937 N Oakley: white wooden porch, pale panels above the windows
  [-3008.6, -3712.8, '10u18410650-0520-4-3f01000--1'], // 3938 N Oakley: white ornament in the porch gable, red door, white stairs
  [-2963.1, -3710.6, '20628010000-182404-3f0-400--4'], // 3939 N Oakley: dark green door, white porch roof, concrete stairs
  [-2965, -3723.2, '10z2a410650-1224-4-3f01-00--4', { gable: [7.9, 11.9, 179] }], // 3941 N Oakley: red house with long white wooden stairs
  [-3010.9, -3722.7, '10j27502550-2844-4-3f40-00--2'], // 3942 N Oakley: white house with black roofs, two stepped gables
  [-2924.7, -1812.2, '20q27102500-080404-380--10--1'], // 3013 N Oakley Ave: grey panels between windows of both floors
  [-2923.7, -1827.6, '60j27502550-0814-4-3800-00--2', { gable: [7.3, 9.2, 1] }], // 3019 N Oakley Ave: two stepped gables with black edges, dark brick base
  [-2997.9, -3060, '204290010600081404-3f00-00--3', { high: 7.901 }], // 3624 N Oakley Ave: dark steep roof, brick stair wall turned sideways
  [-2951.1, -3218, '20725112340-081404-3f1--80--2'], // 3711 N Oakley Ave: round-topped parapet, arched glass block window, narrow side wing
  [-2951.8, -3254.5, '20128000021-122504-3f0--00--4'], // 3723 N Oakley Ave: pale stone bands, white porch rail and posts
  [-2955.5, -3466.7, '2032c0000600020404-3f01-10--4', { high: 8.901 }], // 3825 N Oakley Ave: slate mansard with dormers, pale stone door frame
  [-3011.7, -3609.8, '60j29500550-0814-4-3f00-00--4', { gable: [7.6, 9.2, 1] }], // 3906 N Oakley Ave: dark brick base, black metal skirt roof over door
  [-3010.7, -3683, '10j29500550-0824-4-3f00-00--4', { gable: [7.2, 9.5, 1] }], // 3930 N Oakley Ave: dark base, small black porch roof
  [-1937.5, -3073.9, '20727130000-126004-3fg--00-e4'], // 3623 N Ravenswood: small brown awning over the door
  [-1939.3, -3082.9, '10w17411550-0224-4-3f00-80--1'], // 3625 N Ravenswood: green wooden stairs, green window awning, glass block basement
  [-1939.4, -3090.1, '10j22412650-2210-4-3d00-00--2', { gable: [6.2, 8.4, 2] }], // 3629 N Ravenswood: white wooden stairs, iron fence
  [-1939.5, -3096.7, '20428010000-122405-3d0--00--4', { high: 8.3 }], // 3631 N Ravenswood: brown shingled porch roof, white stair rails
  [-1939.8, -3128, '10j22410650-0--0-4-3f21-00--2'], // 3641 N Ravenswood: tall steep gable, big evergreens in front
  [-1940.7, -3135.7, '10j19411650-0241-4-3f01-00--1', { gable: [5.1, 8.8, 2] }], // 3643 N Ravenswood: full porch with white rails, tan band in the gable
  [-1940.4, -3143.4, '10k29410650-0254-4-3f01-00--1'], // 3645 N Ravenswood: grey wooden porch with balcony on top, turning stairs
  [-1949.4, -3732.6, '10k18431650-0204-4-3f01-00--1'], // 3939 N Ravenswood: cottage with white wooden stairs, iron fence
  [-1949.3, -3739.9, '10j28410650-0820-4-3f20-20--2'], // 3941 N Ravenswood: gabled porch, stairs along the front, lattice below
  [-2461.6, -1739.1, '40135011370-050404-380--10--6', { round: true }], // 2948-2958 N Seeley: wide apartment house with raised parapet ends
  [-2484.2, -3020.4, '207370023---0--504-1n0--00--3', { round: true }], // 3602-3610 N Seeley: big corner apartment house, pale stone bands
  [-3140, -3453.7, '60p--6-3550-0--0-2-1n0--00--1'], // 3819 N Western Ave: low building with green trimmed gable and piers
  [-2148.8, -1525.1, '10y25410550-0--4-4-3g00-80---'], // 2846 N Wolcott: high white base with glass block window
  [-2121.3, -1631, '10n25411650-0500-4-3g0--00--4'], // 2919 N Wolcott: wide house with a small middle gable, white stairs
  [-2158.3, -1917.1, '10n18411650-020c-4-3g11-90--2', { gable: [4.4, 8.5, 1] }], // 3042 N Wolcott: corner porch with stairs inside, glass blocks in stone base
  [-2158.9, -1941.4, '10j17412630-0--4-4-3g0--00--3'], // 3050 N Wolcott: long low front, dark green shutters
  [-2160.8, -2006, '207-2111340-0--014-380--00--2'], // 3104-3106 N Wolcott: raised curve in the parapet, small diamond ornaments
  [-2165.4, -2108.8, '10j27411650-0240-4-3g10-00--2', { gable: [7, 10.1, 91] }], // 3144 N Wolcott: wide porch that wraps round the corner
  [-2174.3, -2306.4, '10v274106---0864-4-3g0--00--2'], // 3238 N Wolcott: flat awning on brackets, white wooden stairs
  [-2178.3, -2322.1, '10v28411650-084014-3g00-20--1'], // 3244 N Wolcott: diamond panel in the gable, small porch pediment
  [-2176.8, -2343.4, '206390000122181804-3g8-d00--4'], // 3250 N Wolcott: black hipped door hood, red door, pale stone ground floor
  [-2184.4, -2897.9, '20727110300-0--404-3g2--00--2'], // 3534 N Wolcott: long plain corner building
  [-2185, -2909.1, '20227000521-180404-3g0--00--4'], // 3536 N Wolcott: yellow brick pattern under the cornice, stone door frame
  [-2185.1, -2928, '202270105---180404-3g0--00--4'], // 3542 N Wolcott: stone door frame, brick stair walls
  [-2183, -2956.7, '40137012050-240404-3g0--10--2', { round: true }], // 3546-3548 N Wolcott: court apartment house with small gables over the bays
  [-2152.5, -2958.2, '5063-0------0--00263g0--00-d-'], // 3547-3549 N Wolcott: black awning over the storefront
  [-2183.5, -3057.9, '20426501550-051004-3f00-00--4'], // 3616 N Wolcott: pale upper floor over brick, wide front, brick fence posts
  [-2154.7, -3119.6, '20237002070-0--404-3f0--00--2'], // 3635-3641 N Wolcott: closed basement windows, long blank brick at the left
  [-2151.4, -3146.3, '203320100122123004-3g0--00--4'], // 3649 N Wolcott: brick entrance porch with a small roof
  [-2184.9, -3162.7, '20527310330-18-404-3f0--00--3'], // 3650-3654 N Wolcott: corner apartment house, battlements over the bay
  [-2188.3, -3215.8, '20125012330-050404-3f0--10--5', { round: true }], // 3706-3708 N Wolcott: battlements, pale stone door surround, wide apartment house
  [-2189.1, -3235.8, '201370123---0--404-3g0--00--1'], // 3710 N Wolcott: stone framed window groups beside an alley
  [-2154.5, -3264.4, '201270110122082404-3g1--00--2'], // 3721 N Wolcott: brown wooden porch with a small gable
  [-2154.6, -3273.1, '20027011000-082004-3g1--20--2'], // 3723 N Wolcott: white wooden porch with a pediment
  [-2198.6, -3348.3, '20121310330-0--004-3d2--00--3'], // 3748 N Wolcott: low wide block with a raised middle parapet
  [-2197.2, -3362.4, '10o26410650-1820-4-3d00-00--4', { round: true }], // 3750-3752 N Wolcott: white pillared porch at the right
  [-2166, -3649.9, '10n17210650-0--4-4-3e01-80--1', { gable: [4.2, 8.1, 1] }], // 3915 N Wolcott: plain gable end, orange brick base with glass blocks
  [-2165.5, -3736.9, '20117011050-182404-3e01-00--1'], // 3943 N Wolcott: entrance at the right side, wide brick gable
  [-2309, -3109.4, '20625502550-240404-3f00-10--3', { round: true }], // 1940 Patterson: black metal bay under a steep gable, stone door frame
  [-2068.4, -2964.8, '10v25410650-0820-4-3f20-00--2'], // 1825 W Addison: big spruce in front
  [-2077.4, -3014.1, '10o29410650-1224-4-3f01000--4'], // 1828 W Addison: red door, wooden stairs, brick base
  [-2084.7, -3014, '2003a000121-020404-3f2--00--3'], // 1830 W Addison: top floor set back, French windows with iron rail, open stairs
  [-2092.8, -3015.9, '10j28410650-1224-4-3f01-00--4'], // 1832 W Addison: hipped porch roof, white railings, double door
  [-2114.5, -3017.8, '30d270100---12-4-4-3f0--00--4'], // 1840 W Addison: rough grey stone blocks
  [-2202.5, -2962.4, '10p27310650-1820-4-3f01-20--3'], // 1909 W Addison: dark gabled porch, recessed corner beside upper bay
  [-2234.6, -3012.1, '20138000021-183004-3f0--00--4'], // 1918 W Addison: corbelled brick cornice, dark porch on brick piers
  [-2258.2, -3011.3, '20137000021-123404-3f0--00--4'], // 1926 W Addison: carved stone ornaments over windows, wide stone stairs
  [-2254.5, -2960.9, '20127010021-182404-3f0--00--4'], // 1927 W Addison: twin house, wide porch shared with right half
  [-2263.3, -2961, '201270100122122404-3f0--00--4'], // 1929 W Addison: twin house, wide porch shared with left half
  [-2277.9, -2961.2, '10p23410650-1220-4-3f01-00--4'], // 1933 W Addison: white urns before porch, low iron fence
  [-2285.5, -2963, '10p23412650-0820-4-3f00020--1'], // 1935 W Addison: red door, ornate white pediment, overhanging gable
  [-2293.3, -2961.3, '10j18412650-1820-4-3f01-20--1'], // 1939 W Addison: steep gabled porch, small panes in upper sashes, iron fence
  [-2316, -2959.3, '20129010021-182404-3f0--00--4'], // 1945 W Addison: pale metal cornice, concrete stairs
  [-2323.5, -2962.2, '10p18411650-0840-4-3f01-00--1'], // 1949 W Addison: white railing and lattice under porch
  [-2394.8, -2958.3, '205323---00----004-3f0--00---'], // 2007 W Addison
  [-2402.7, -2957, '200390020---022405-1n0--00--1', { high: 14.3 }], // 2009 W Addison: stone balustrades, iron balconies, round arched windows on top, stone corners
  [-2415, -3009, '20627000030-122404-1n0-d80--3'], // 2010 W Addison: white columns on the porch, glass block basement window
  [-2410.4, -2959.7, '10p28410650-1824-4-1n00-00--3'], // 2011 W Addison: two storey bay covers most of front, white stairs
  [-2417.7, -2959, '10j284126---0810-5-1n0--20--1', { high: 8.7 }], // 2013 W Addison: gabled hood on brackets, dark wooden landing
  [-2422.4, -3008, '20037008021-280004-1j0--00--1'], // 2014 W Addison: iron balconies, pale stone frame round the wide windows
  [-2424.9, -2958.8, '10n-2411650-28-0-4-1n0--00--1', { gable: [5.9, 9.5, 91] }], // 2015 W Addison: projecting ground floor with its own roof
  [-2429.6, -3007.4, '20022000012212-004-1n0--00--3'], // 2016 W Addison
  [-2435.1, -2957.9, '10l22410650-28-0-4-1n01-00--2'], // 2019 W Addison: dark red trim, upper balcony, shingled skirt between floors
  [-2541.6, -3011.7, '10o28410650-0520-4-3f2--01--3', { hip: [7.6, 11.3, 91] }], // 2052 W Addison: red wooden stairs, small dormer on the roof
  [-2547.3, -2962.1, '501--0---70-05-002l3f0--00-5-'], // 2055 W Addison: low storefront, long dark green awning, raised parapet ends
  [-2633.8, -2954.8, '10o25410650-1820-4-1n01-20--3'], // 2117 W Addison: gabled porch, deep eaves
  [-2638.3, -3010.3, '30d220100---1220-4-1n0--00--4'], // 2118 W Addison: dark blue porch posts
  [-2647.6, -3011.2, '10j25410650-1820-4-1n40-20--2', { gable: [6.6, 8.6, 90] }], // 2122 W Addison: gabled porch roof, wide white wooden stairs
  [-2689.9, -2952.1, '200314100---056004-1n0--00--1'], // 2137 W Addison: small dark awning, stone blocks round door
  [-2740.8, -2952.3, '20122312300-0--004-3f0--00--1'], // 2153 W Addison
  [-2788.2, -2995.7, '20127302200-080c05-3f1--10--2', { high: 8.8 }], // 2200 W Addison: row of brick townhouses, round heads above, pale stone base
  [-2801.1, -2951.2, '20127010021-122004-1n0--00--4'], // 2207 W Addison: porch on brick piers, wooden stairs
  [-2821.1, -3005.3, '20022010030-122104-1n0--00--4'], // 2212 W Addison: pale stone bands
  [-2837.5, -2953.5, '20022412521-28-104-1n0--00--1'], // 2219 W Addison: wide bands of white windows
  [-2847, -2951.8, '20025712330-280514-3fh-a00--3'], // 2221 W Addison: bands of four windows, white door, stone diamonds
  [-2892.8, -2950.2, '20027012330-1--404-3f0--00--2'], // 2237 W Addison: windows with leaded top panes, small stone ornaments
  [-2903.3, -3000.2, '20422010030-182004-3f0--00--4'], // 2238 W Addison
  [-2901.7, -2951.3, '204270--030-183404-3f0--00---'], // 2241 W Addison
  [-2103.1, -3015.7, '10n-6210650-3840-4-3f4--20--3'], // 1836 W Addison St: corner turret with a pointed roof, wide full porch
  [-2395.6, -3015.5, '203450010210051c04-3f80-00--4', { high: 13.901 }], // 2004 W Addison St 3W: dark metal top floor with three dormers, limestone ground floor
  [-2022.8, -2000.9, '10q29412650-0224-4-3800a00--1', { gable: [7.2, 9.9, 92] }], // 1818 W Barry: white door, narrow white columns, half round fan in gable
  [-2030.6, -1999.3, '10u25412650-0220-4-3800-20--1'], // 1820 W Barry: round window in gable, small white gabled porch
  [-2038.3, -1999, '20527002050-282404-3800-00--2', { gable: [7.3, 11.1, 91] }], // 1822 W Barry: steep dark gable, brick chimney, stone framed bay
  [-2045.7, -1998.1, '11029410650-1204-4-3801-00--4'], // 1824 W Barry: white shingled skirt between floors, dark wooden stairs
  [-2044.7, -1956.3, '10v28412650-0844-4-3801-00--1', { gable: [7.1, 9.5, 91] }], // 1825 W Barry: tapered white porch posts, small attic window
  [-2053.2, -1995.8, '10j19411650-0240-4-3801-00--1', { gable: [5.1, 9, 92] }], // 1828 W Barry: triangular windows over pair in gable, white railings
  [-2061, -1999.4, '10k18410650-0220-4-3801-20--1'], // 1830 W Barry: tan shingles in gable, small gabled wooden porch
  [-2060, -1955.4, '10j16412650-0840-4-380--00--1'], // 1831 W Barry: broad dormer, green porch posts, white picket fence
  [-2067.5, -1954.7, '10j18411250-0840-4-3804-00--1'], // 1833 W Barry: big arched window in gable, red posts, lattice
  [-2075.7, -2003, '20527000521-022104-382--00--3'], // 1834 W Barry: broad stone band under parapet, porch with brick base
  [-2075, -1954.3, '20428000021-020005-382-d00--3', { high: 8.9 }], // 1835 W Barry: stone balustrade on parapet, black door
  [-2083.9, -1996.6, '10n19411650-1420-4-380--21--1', { hip: [5.3, 9, 92] }], // 1838 W Barry: dormer with small hipped roof, white gabled porch
  [-2082.5, -1949.7, '20028005000-080404-381--10--2'], // 1839 W Barry: very large windows, stone framed entry
  [-2091.4, -1996.7, '20428002021-020405-381-d10--2', { high: 8.9 }], // 1840 W Barry: new narrow house, black door, stone framed windows
  [-2090.5, -1952.6, '60p2821151230804-4-381--00--2'], // 1841 W Barry: dark red stairs and doors
  [-2099.1, -1995, '10t27410650-1204-4-3801-00--4'], // 1842 W Barry: small iron balcony with door over entrance
  [-2106.6, -2001.4, '20323001050-02-004-3800-00--3'], // 1844 W Barry: half round window in gable, stone framed windows
  [-2113, -1954.1, '20926003550-082004-3800f20--2'], // 1849 W Barry: small gabled porch, wooden door
  [-2120.8, -1951.8, '10m29402650-0820-4-3811-00--2'], // 1851 W Barry: pointed porch roof with arched opening
  [-2131.4, -2003.1, '20023000021-1--004-380--00--7'], // 1852 W Barry: limestone bow in the middle, terrace with iron rail, garden
  [-2159.1, -1957.1, '10j21410600-3800-c-384--00--3'], // 1901 W Barry: corner turret with pointed roof
  [-2167.7, -1952.6, '20029010030-183404-380-f00--4'], // 1903 W Barry: wooden door, wide porch on brick piers
  [-2175.2, -1996.7, '10o23411650-0-40-4-3800-00--2', { gable: [6.2, 9.2, 91] }], // 1906 W Barry: octagonal vent in gable, long arched porch
  [-2175.1, -1952.5, '10q18411650-1800-4-3801d00--1'], // 1907 W Barry: white gable top, black door
  [-2183, -1995.3, '20027001021-080505-380-f00--3', { high: 8.5 }], // 1908 W Barry: high brick parapet with stone bands, wooden door
  [-2182.4, -1949.7, '10q28412650-0248-4-3800-00--1'], // 1909 W Barry: deep shingled porch roof, stone base
  [-2190.2, -1999.5, '10n28410650-0840-4-3820-00--3'], // 1910 W Barry: white terrace over the porch, arched ground floor windows
  [-2190.4, -1952.2, '10p19412250-0840-4-3801020--1'], // 1911 W Barry: red door, gabled porch entry, white pipe railings
  [-2197.9, -1996.2, '10y18411650-0224-4-3801000--1', { gable: [5, 8.7, 92] }], // 1912 W Barry: red door, red iron rails, triple window beside porch
  [-2197.2, -1949.9, '20028000021-120004-380--00--4'], // 1913 W Barry: plain new brick, dark door
  [-2205.6, -1995, '10o28410250-0840-4-3820-00--3'], // 1916 W Barry: white terrace over porch, arched windows and door
  [-2205.7, -1953.1, '10k274--6---0504-4-380--00---'], // 1917 W Barry: white stair rails, double glass door
  [-2213.1, -1994.8, '10j254--650-0220-4-3800-00---', { gable: [7, 10.1, 92] }], // 1918 W Barry: black gable, black slatted fence
  [-2213.2, -1950.7, '10p22411650-0810-4-3800-00--1', { gable: [6.2, 8.9, 91] }], // 1919 W Barry: steep gable, small peaked hood
  [-2220.7, -1996.2, '10u26412650-0240-4-3800-20--1'], // 1920 W Barry: small gable on the porch roof, white rail
  [-2220.8, -1951.6, '10v294--5---2224-4-380--00---'], // 1921 W Barry: three tall windows with transoms, dark stairs
  [-2228.4, -1951.3, '20015005050-180004-3801700--1', { gable: [4.8, 8.9, 92] }], // 1923 W Barry: stone bay with green copper roof, blue grey door
  [-2235.8, -1995.4, '10p22412550-0--0-4-3801-00--2'], // 1926 W Barry: clipped gable, enclosed stair tower with pointed opening
  [-2236.1, -1951.4, '10m16411650-1820-4-3801-00--1', { gable: [4.9, 8.8, 91] }], // 1927 W Barry: white railings, lattice under porch
  [-2243.4, -1995.5, '20429012500-020405-380-000--1', { high: 9.1 }], // 1928 W Barry: yellow brown brick, patterned panels, stone stairs, red door
  [-2243.6, -1951.3, '200270010210020404-3800-00--3', { high: 7.101 }], // 1929 W Barry: high grey shingled mansard, stone framed door
  [-2251.3, -1952.4, '10t27412650-2240-4-3840-00--2', { gable: [7, 10.2, 91] }], // 1931 W Barry: double gable, tapered porch posts on stone
  [-2258.7, -1946.9, '20522000021-08-004-382--00--2'], // 1933 W Barry: arched ground floor openings
  [-2261.6, -1995.6, '10l26410650-1240-4-3841-00--4'], // 1934 W Barry: gabled dark porch roof
  [-2266.8, -1950.4, '10j294--650-0850-4-3800-00---'], // 1935 W Barry: white porch with balcony above
  [-2270.8, -1995.3, '10l27410650-1240-4-3841-00--4'], // 1936 W Barry: green stairs, white porch posts and railing
  [-2274.1, -1950.9, '10k18411550-1610-4-3801-20--1'], // 1939 W Barry: steep small gable over the door
  [-2280.5, -1995.4, '10o26410650-1250-4-3801-00--4'], // 1940 W Barry: brown wooden porch with large balcony above
  [-2281.8, -1950.7, '10y15411650-1800-4-3801-00--1'], // 1941 W Barry: white pediment over door, white bay with dark roof
  [-2290.5, -1994.8, '10n25410650-1240-4-3841-00--4'], // 1942 W Barry: stands beside alley, flowers along porch
  [-2289.7, -1949.5, '10p26410650-1860-4-3800-00--3'], // 1943 W Barry: metal awning on posts, stands beside alley
  [-2311.8, -1957.7, '20441001000-080104-380--10--4'], // 1955 W Barry: plain apartment block with thin stone bands
  [-2397, -1993.8, '10p17401650-0840-4-3801-00--1', { gable: [4.9, 9.3, 91] }], // 2012 W Barry: large porch window, white railings
  [-2405.5, -1992.8, '20222000070----004-380--00--3'], // 2014 W Barry: open stone balustrade on roof, brick fence posts with iron fence
  [-2414.1, -1992.5, '60j264--550-0220-4-3800300---'], // 2018 W Barry: yellow door, upright white boards, grey stairs
  [-2422.6, -1992.2, '10j-9403650-0848-4-380--20--1', { gable: [6.8, 10.4, 91] }], // 2020 W Barry: narrow dormer, gabled porch entry, stone base
  [-2430.8, -1992.2, '10u25411650-0840-4-3800-00--1'], // 2022 W Barry: big spruce before the front
  [-2439.7, -1995.8, '204330000---221604-380--00--2'], // 2024 W Barry: stone quoins, metal hood, steep dark gable on top
  [-2447.7, -1991.7, '10o27412250-0240-4-3800-20--1', { gable: [7, 8.9, 92] }], // 2028 W Barry: gabled porch entry, wide arched window above
  [-2455.9, -1991.4, '10v28412250-0220-4-3800-20--1'], // 2030 W Barry: timber gable over the entry
  [-2464.5, -1995.4, '20028011021-080404-380--10--3'], // 2034 W Barry: high parapet with stone panels, French windows with iron rails
  [-2472.8, -1996.5, '20029001021-084004-380--00--3'], // 2036 W Barry: long porch behind a tree, iron fence
  [-2481, -1992.7, '10l16415550-0840-4-3801-00--1', { gable: [4.1, 7.5, 91] }], // 2038 W Barry: small wooden balcony at upper window, round window
  [-2489.7, -1993.8, '20129002000-080404-381--90--2'], // 2042 W Barry: three glass block openings in the parapet
  [-2498.2, -1990.8, '10j15411650-1204-4-3801-10--1'], // 2044 W Barry: pale brick ground floor, bow window, beside alley
  [-2578.2, -1989.8, '10j15511550-0210-4-3801-00--1', { gable: [5.5, 9.8, 92] }], // 2106 W Barry: small cottage, black shutters
  [-2603.7, -1947.6, '10m15311650-0820-4-3801700--1', { gable: [4.4, 8.7, 91] }], // 2115 W Barry: pale blue door, raw wooden railing, side stairs
  [-2608.3, -1993.2, '30c38202500-0254-4-380--00--1', { high: 12.3 }], // 2116 W Barry: modern stacked balconies with glass rails and flower pots
  [-2611.3, -1942.4, '20026105021-020004-381-200--2'], // 2117 W Barry: huge stone framed windows, stone pediment over orange door
  [-2615.8, -1992.6, '10q294--550-0824-4-3800-00---'], // 2118 W Barry: large white grid window
  [-2631.3, -1987.7, '10n23412650-0210-4-3811d20--2'], // 2122 W Barry: sage shingles in the gable, small gabled hood, hedge
  [-2627.1, -1941.2, '10q27412650-0240-4-3810-00--2'], // 2123 W Barry: double gable, white porch on pale stone
  [-2634.5, -1941, '10o27412650-0240-4-3810-20--2'], // 2125 W Barry: gabled porch, posts on tan stone piers
  [-2639.1, -1988.1, '10n22412650-0210-4-3811-20--2', { gable: [7.3, 10.7, 92] }], // 2126 W Barry: sage green gable, timber gabled hood over door
  [-2646.8, -1988.8, '20128010250-020404-3820-00--3'], // 2128 W Barry: round headed upper windows, French windows with iron rail
  [-2661.8, -1985.1, '10j27402550-2210-4-3840-00--1', { gable: [7, 9.1, 91] }], // 2132 W Barry: main door on upper floor, long white stairs
  [-2662.1, -1946.3, '10u25410650-1824-c-3801-20--4'], // 2135 W Barry: two dark doors under white pediment
  [-2669.6, -1992.9, '20625052050-020004-3810-10--2'], // 2136 W Barry: arched window group above, plain modern brick
  [-2670.3, -1942.7, '10q274--5---0820-4-380-a00---'], // 2137 W Barry: white door frame and stairs
  [-2677.7, -1937.6, '10m154--650-0840-4-3801-00---', { gable: [4.7, 8.6, 91] }], // 2139 W Barry: low cottage, dark gable, white picket fence
  [-2684.8, -1985.6, '10j1a400650-0804-4-3821-00--3', { gable: [5.4, 8.6, 93] }], // 2140 W Barry: long white stairs, dormer with round window
  [-2692.3, -1987.2, '20112042050-0--004-380--01--2'], // 2142 W Barry: bungalow, orange roof with cream dormer, brick chimney
  [-2685.1, -1942, '20425502500-280004-380--00--2'], // 2143 W Barry: black panelled box with very large grid window
  [-2699.6, -1991.3, '10n27411650-2240-4-3840-00--2'], // 2144 W Barry: double gable, orange shingle porch roof
  [-2692.9, -1940.6, '10v27412650-0840-4-3810e00--2'], // 2145 W Barry: tapered porch posts on stone, brown door
  [-2713.8, -1989, '10q284--650-050c-4-3800-10---'], // 2148-2150 W Barry: very wide house, tall white window rows, stone base
  [-2819.7, -1944.3, '202-1415550-0--004-380--00--1'], // 2219 W Barry: low ranch house with broad brown roof
  [-2826.3, -1987.4, '10n18412650-0228-4-3801-20--1', { gable: [5, 9.1, 91] }], // 2220 W Barry: steep flared gable over porch, stone base
  [-2829, -1944.7, '10s27412650-0810-c-3811000--2'], // 2223 W Barry: fish scale shingles in gable, two dark red doors
  [-2836.8, -1944, '20012012550-0--004-380--00--1', { hip: [4.3, 6.8, 92] }], // 2225 W Barry: bungalow, orange shingle roof
  [-2841.5, -1988.7, '10j26413650-0840-4-3800-00--2'], // 2226 W Barry: grey shingled porch roof, flower boxes on railing
  [-2844.3, -1944.7, '10v224--650-0800-c-3801-00---'], // 2227 W Barry: dark shingles in gable, two doors with fan lights
  [-2849.1, -1985.2, '10k27410650-1824-4-3801-00--4'], // 2228 W Barry: orange wooden stairs, skirt between floors
  [-2856.6, -1986, '20b255005120181004-380-020--4'], // 2230 W Barry: small pediment over cornice, dark red door
  [-2864.1, -1986, '20u17411550-020404-3801200--1'], // 2234 W Barry: deep blue painted brick, orange wooden door with glass
  [-2872.1, -1984.5, '10o17111650-2224-4-3801-20--2'], // 2236 W Barry: gabled porch, box window with little roof
  [-2883.5, -1946.4, '20025012300-050404-380--00--4'], // 2237 W Barry: long corner building, side wall of yellow brick
  [-2879.4, -1985.4, '10p17411650-0224-4-3801-00--1', { gable: [4.9, 9.2, 91] }], // 2238 W Barry: shingled skirt roof across front, triple window below
  [-2887.3, -1983.8, '10o18411650-0824-4-3801-00--1'], // 2240 W Barry: white horizontal stair rails, triple window below
  [-2895.3, -1983.6, '10w17410650-0800-4-3801a00--1'], // 2244 W Barry: pale mint cottage beside alley, double white door
  [-2068.1, -2002.7, '20329000021-020c04-380--00--4'], // 1832 W Barry Ave: four narrow stone framed windows, pale stone base
  [-2252.2, -1998.3, '10j23502550-0220-4-3800-00--2', { gable: [7, 9.5, 91] }], // 1930 W Barry Ave: white and black front, black window box below
  [-2586, -1994.2, '10s-3401650-0800-4-380--10--1', { gable: [5.9, 9.5, 91] }], // 2108 W Barry Ave: row of tiny square windows in the gable
  [-2618.9, -1941.5, '10j22505550-2220-4-3800300--2', { gable: [7.7, 11.6, 91] }], // 2119 W Barry Ave: black framed window bay with orange panel, yellow door
  [-2624.1, -1993.6, '20027410450-0--404-3820-00--2', { upper: 0xdfd8c2, gable: [7.4, 9.5, 91] }], // 2120 W Barry Ave: cream boards on the top floor over brick, green window caps
  [-2653.8, -1991.4, '20925100500-080004-380--10--4'], // 2130 W Barry Ave: ivy column at the left edge, iron fence
  [-2129.6, -1949.4, '10v224--650--5-0-4-3g02-00---', { gable: [6.9, 9.5, 91] }], // 1853 W Barry Ave 1: white picket fence, vine-covered right side
  [-2195.5, -2198.9, '30s22410500-1260-4-1l0--00-d3'], // 1910 W Belmont: pale blue rough stone facing, black awning over the stairs
  [-2318.1, -2153.2, '20532108----0--000-1v0--00--3'], // 1951-1953 W Belmont: deep recessed balconies between brick piers
  [-2328.8, -2145.7, '5053-411570-0--002-1v0--00--2'], // 1955 W Belmont: white stone caps on parapet, stone shop front
  [-2783, -2187.3, '10l224106---1220-4-1r0--00--4'], // 2206 W Belmont: grey hipped porch roof on wooden posts
  [-2352.5, -3504.6, '20037010000-0--404-3f2--00--2', { round: true }], // 1938-1940 W Berenice: plain front on corner, pale corner blocks at windows
  [-2215.8, -3314.5, '20022700300-080004-1u2--10--2'], // 1910 W Bradley Place: stone flower urn on brick pier
  [-2253.2, -3312.3, '202350100122122505-1u0--00--4', { high: 11.9 }], // 1922 W Bradley Place: green metal cornice, pale stone bands
  [-2290.1, -3314.6, '10k15410650-0540-4-1u21-00--2', { gable: [4, 8.1, 91] }], // 1934 W Bradley Place: deep porch, white railings, lattice, long stairs
  [-2298.4, -3310, '10u22410650-1220-4-1u01-20--4', { gable: [6.2, 9.4, 91] }], // 1936 W Bradley Place: big overhanging gable, white gabled porch
  [-2390.2, -3264.1, '10q27410650-3640-4-3f4--21--4', { hip: [7, 8.3, 91] }], // 2001 W Bradley Place: corner turret with pointed roof, dormer, white porch
  [-2399.8, -3265.6, '20117412650-082404-3f04-00--1'], // 2005 W Bradley Place: arched three part window in white gable
  [-2551.6, -3307.3, '10y27413650-1440-4-3f4--20--4'], // 2054 W Bradley Place: small dormer gable, long white porch
  [-2560.9, -3309.9, '20227412550-0--404-3f0--00--1'], // 2056 W Bradley Place: plain postwar block, side facing corner
  [-2557.3, -3263.5, '10q27412650-0540-4-3f01-00--1', { gable: [7, 11, 91] }], // 2057 W Bradley Place: timbered gable of brown shingles, porch on stone piers
  [-2601.1, -3308, '203290100122122404-3f0--00--4'], // 2104 W Bradley Place: ornate stone heads, grey stone stairs
  [-2602.7, -3263.3, '208220---50-0--004-3f00-00---', { gable: [7.3, 11, 92] }], // 2107 W Bradley Place: tile roof, massive pale brick piers
  [-2747.8, -3260.3, '10n294--650-0820-4-3f01-00---'], // 2153 W Bradley Place: wooden stairs behind bare trees
  [-2753.3, -3303.5, '10v28410650-0820-4-3f21-00--2'], // 2154 W Bradley Place: recessed balcony on second floor, white stairs
  [-2171.7, -3568.9, '10j284--650--240-4-3e0--00---'], // 1855 W Byron: white porch with white stairs
  [-2179.8, -3575.6, '20621412650-0830-4-3e11f00--2', { upper: 0xe0dfd9, gable: [7, 8.9, 92] }], // 1857 W Byron: sage shingles in the gable, tan brick ground floor, wide wooden door
  [-2188.7, -3569.1, '20129011050-080c04-3e10-10--2'], // 1901 W Byron: three joined round arched windows, rough stone base
  [-2200.7, -3573, '203270010212164404-3e4--00--2'], // 1905 W Byron: curved porch on white columns with stone balustrade above
  [-2213.5, -3613.2, '20035011040-050404-3e0--10--5'], // 1906-1908 W Byron: stone framed stair windows in the middle, arched stone entrance
  [-2223.5, -3613.4, '20027002050-080404-3e00-10--1'], // 1912 W Byron: brick gable, brick fence posts with iron fence
  [-2238.5, -3615.4, '10j28410650-1225-4-3e01-00--4'], // 1916 W Byron: blue painted bands, small balcony in the gable, brick fence
  [-2353.4, -3577.9, '20737000121-18-504-3f0--00--4', { round: true }], // 1951-1953 W Byron: bright yellow brick with pale bands, dark cornice
  [-2554, -3571.3, '200370100122165c04-3f0--00--4', { round: true }], // 2053-2055 W Byron: recessed balconies in the middle, white cornice, pale stone base
  [-2606.6, -3604.4, '20137010300-182c04-3f0--00--5', { round: true }], // 2102-2104 W Byron: pale stone base, iron fence
  [-2609.5, -3573.2, '20637100121-0--404-3f2--00--3', { round: true }], // 2103-2105 W Byron: dark brick base, toothed brick corners, small middle windows
  [-2855.6, -3570.8, '20227012030-0--404-3f0--00--2'], // 2217-2219 W Byron: dark brick base, arched basement windows, stepped parapet
  [-1999.4, -2764.3, '20115305500-080404-3f0--10--3'], // 1801 W Cornelia: long low brick building with large dark windows
  [-2054.4, -2806.6, '202240100622320004-3f00-00--4', { high: 6.501 }], // 1820 W Cornelia: shingled turret roof over the bay, beside elevated railway
  [-2066.9, -2808.5, '200260100622120405-3f00-00--4', { high: 7.201 }], // 1824 W Cornelia: row house, dark shingled roof with cap over the bay
  [-2072.1, -2764.3, '10p19412650-0824-4-3f01-00--1', { gable: [5.8, 9.2, 91] }], // 1827 W Cornelia: front porch under a sloping roof, white stairs
  [-2079.6, -2764.9, '10y19412650-0804-4-3f01a10--1'], // 1829 W Cornelia: white double doors, long white stairs, brown side dormers
  [-2095, -2805, '200260100622080405-3f21-00--2', { high: 8.501 }], // 1834 W Cornelia: row house, tall mansard with grey patterned shingles and white dormer
  [-2101, -2805.9, '201244000622182404-3f00-00--4', { high: 6.501 }], // 1836 W Cornelia: row house, porch on white columns, red stairs, grey shingled roof
  [-2301.2, -1389.9, '200317103502120004-1o41-00--4'], // 1966 W Diversey Parkway: narrow brick house, small window in the gable
  [-2308.4, -1396.3, '10m--4--500-0--0-2-1o0--00-d-'], // 1970 W Diversey Parkway: long black awning, low small shop
  [-2138.8, -2908.9, '200224100122182004-3g4--00--4'], // 1846 W Eddy: white porch roof
  [-2145.2, -2908.8, '200224100122122004-3g4--00--4'], // 1848 W Eddy
  [-2151.8, -2908.6, '20022010000-0--004-3g0--00--4'], // 1850 W Eddy: long side front on corner, small upper windows, wooden fence
  [-2120.6, -2050.7, '201220---50-0--004-3g0--01---'], // 1851 W Fletcher: round arched dormers in the eave
  [-2133.1, -2057.6, '10p26410650-2801-4-3g01010--3', { gable: [7.4, 11.2, 91] }], // 1853 W Fletcher: red door, white bands between floors, corner house
  [-2161.4, -2052.5, '10p2c418650-0854-4-3g04-00--1'], // 1901 W Fletcher: two white balconies across the front, arched gable window
  [-2176.2, -2094, '10m22413650-0-40-4-3g0--01--1', { hip: [6.4, 7.7, 92] }], // 1904 W Fletcher: dormer on the roof, dark deep porch
  [-2150, -1593.4, '20421400650-3400-4-3g41000--3', { upper: 0xc8bfaa, gable: [7, 10.3, 92] }], // 1900 W George: corner turret with pointed roof, brick ground floor, red door
  [-2149.3, -1553.9, '10j22400650-3200-4-3g41-00--4'], // 1901 W George: corner turret with pointed shingled roof
  [-2158.5, -1590.1, '10j22400550-0--0-4-3g21-00--2', { gable: [6.2, 9.7, 91] }], // 1904 W George: plain white boards, small gable window
  [-2165.6, -1547.9, '201220100---0--104-3g2--00--2'], // 1907 W George: pale stone band between the floors
  [-2094.7, -3418.4, '204260000122121404-3g0-f00--4'], // 1830 W Grace: brown metal hood, wooden door, garden with iron fence
  [-2106.1, -3418.5, '203354100---122004-3g0--00--4'], // 1832 W Grace: porch with small gable on white columns, iron fence
  [-2115.9, -3418.6, '10n29412650-0240-4-3g00-00--1'], // 1836 W Grace: greenish shingles above, white porch and stairs
  [-2143.3, -3415.5, '206350110122180c04-3g0--10--4'], // 1844 W Grace: round stone arch over the door, pale stone base
  [-2598.3, -3409.3, '20722000550-0-4004-3f2--01--3', { round: true, hip: [7.1, 10.7, 91] }], // 2100 W Grace: wide dormer, balcony with balusters and stone urns over the porch
  [-2604.8, -3359.5, '30d27000021-3824-4-3f0--20--4'], // 2105 W Grace: pointed roof over the bay, white porch columns
  [-2609.9, -3413.4, '20722010550-0-4004-172--01--3', { hip: [6.9, 8.2, 92] }], // 2106 W Grace: balcony with dark balusters and urn over porch, ivy on side
  [-2628.2, -3410.4, '20028000021--84404-170--00--2'], // 2112 W Grace: porch on grey columns, iron railings
  [-2646.1, -3410, '20027010021-182504-170--00--4'], // 2118 W Grace: broad pale stone bands, white porch columns
  [-2650.6, -3360.3, '204274100----22004-3f0--00--3'], // 2121 W Grace: red stairs
  [-2658.5, -3359, '30d264100---1824-4-3f0-f00--4'], // 2123 W Grace: white porch roof, wooden door
  [-2673.6, -3359.7, '200270000122182c04-3f0--00--4'], // 2129 W Grace: rough stone base, porch on white columns, black stairs
  [-2682.1, -3359.3, '10j26410650-1824-4-3f0--01--4'], // 2131 W Grace: dormer with two windows and small hipped roof
  [-2691.4, -3359.7, '10n26410650-1824-4-3f04-00--4'], // 2133 W Grace: white upper shingles, half round window in the gable, wooden stairs
  [-2700.2, -3355.5, '10q27410650-1820-4-3f01-00--4'], // 2137 W Grace: pointed porch roof, white lattice, iron fence
  [-2707.8, -3407.1, '20427000050-080404-3f20-00--3', { gable: [7.3, 9.6, 93] }], // 2138 W Grace: carved stone window frames, flower boxes, iron fence
  [-2717, -3405.9, '10s28410650-1220-4-3f01-00--4'], // 2142 W Grace: shingles in the gable, dark wooden stairs
  [-2718.2, -3360, '10j2c410650-1854-4-3f04-00--3'], // 2143 W Grace: round arched window in the gable, white balcony, long stairs
  [-2726.2, -3406.8, '20125011330-020404-3f1--90--2'], // 2144 W Grace: glass block basement windows, willow-like tree before it
  [-2734.3, -3404, '10l29410650-1224-4-3f04-40--4'], // 2146 W Grace: great round arched gable window, small balcony above the porch
  [-2743.6, -3410.6, '20426300021-122004-3f0--00--4'], // 2148 W Grace: porch roof on brick posts, wooden stair rails
  [-2736.4, -3357, '20027000250-020504-3f20-00--3'], // 2149 W Grace: round headed upper windows, broad stone band
  [-2752.5, -3405, '10o27410650-1224-4-3f01e20--4'], // 2152 W Grace: gambrel barn roof, small pointed porch, brown door
  [-2755.1, -3359.7, '20525305550-024004-3f10-00--2', { gable: [7, 11.1, 92] }], // 2153-2155 W Grace: dark all over, deep porch, projecting gabled right half
  [-2806.4, -3395.6, '20121310330-080004-3f2--10--3'], // 2204-2210 W Grace: corner building, brick cornice with round ornament, one wide lower window
  [-3105.5, -3390.6, '20622102030-0--004-3f0--00--2'], // 2334-2336 W Grace: corner building with angled corner, long rows of windows
  [-3104.6, -3362.8, '20122010000-0--004-3f0--00--4'], // 2335-2337 W Grace
  [-2549.4, -3359.5, '20422500550-021004-3f01-00--4', { gable: [6.7, 9.5, 91] }], // 2053 W Grace St: large black window front below, white side wing
  [-2709.1, -3357.6, '10q2a410650-1824-c-3f01-20--4', { gable: [7.4, 9.2, 91] }], // 2139 W Grace St: white porch pediment, open loggia at upper right
  [-2727.3, -3356.6, '20b29100050-082404-3f00-00--4', { gable: [7.6, 9.2, 91] }], // 2147 W Grace St: white painted brick, very tall ground floor windows
  [-2135.3, -2512.9, '20022001200-0--004-3g0--00--3'], // 1844-1848 W Henderson: round arched upper windows with pale stone surrounds
  [-2967.9, -3745.4, '500--705530-0--002-360--00-d-'], // 2257 W Irving Park Rd 301: tall narrow windows at the left, black awning
  [-2211.4, -3768.6, '206221-3500-0--100-360--00--3'], // 1907 W Irving Park Road: red brick upper floor set back, stone band below it
  [-2280.3, -3768, '200360100122182504-360-000--4'], // 1929 W Irving Park Road: red doors, pale stone bands
  [-2287.8, -3770.4, '30c42202521-0-50-0-360--00--1'], // 1933 W Irving Park Road: balconies between tall stone columns
  [-2539.7, -3761.2, '30d2d010021-1824-4-3f0--00--4'], // 2047 W Irving Park Road: long stairs with white iron rails, porch on iron posts
  [-2844.5, -3743.2, '40027010021-0--404-360--00--1'], // 2215 W Irving Park Road: toothed stone corners, pale stone wing with narrow windows at the right
  [-2083.2, -3671.8, '204224105122--4004-0r0--00--4'], // 1825 W Larchmont
  [-2151.8, -3716.7, '10x22412650-1840-4-3e40-00--2'], // 1844 W Larchmont: broad white frames, white porch and fence
  [-2151.2, -3673.5, '10t28411650-0540-4-3e01-00--2'], // 1847 W Larchmont: broad white corner boards, several gables, corner house
  [-2163.5, -3715.5, '10n27410650-1844-4-3e40-20--4', { gable: [6.9, 11.3, 91] }], // 1850 W Larchmont: broad blank gable, porch with small pediment over the stairs
  [-2166.8, -3670.8, '10j18411550-0244-4-3e01-00--1', { gable: [5.7, 10, 91] }], // 1851 W Larchmont: reddish shingled roof, brick base, curved porch roof
  [-2195.3, -3722.4, '2002771001201--404-3e0--00--6'], // 1900 W Larchmont: long front, dark cornice
  [-2193.9, -3670.9, '10o27410650-1854-4-3e0--01--3', { hip: [8.4, 12.5, 92] }], // 1901 W Larchmont: large gabled dormer, brick basement, balcony over the porch
  [-2202.1, -3668.5, '10p264--550-0840-4-3e00-00---'], // 1903 W Larchmont: white porch railing and white stair rails
  [-2203, -3715.4, '10j27401650-0840-4-3e10-20--2'], // 1904 W Larchmont: small double gable, white porch with lattice
  [-2210.7, -3715.6, '10j18411650-0220-4-3e01-20--1', { gable: [5.3, 8.6, 91] }], // 1906 W Larchmont: steep small gable in the roof slope, white stairs
  [-2125, -2300.3, '10j26410650-1220-4-3g01-00--3'], // 1842 W Melrose: porch with small pointed roof, twin gable windows
  [-2132.3, -2303.3, '20326000221-020104-3g2--10--3'], // 1844 W Melrose: broad stone bands, row of oval openings in the parapet
  [-2139.8, -2303, '10j2a411650-2824-4-3g01-00--2'], // 1846 W Melrose: corner house on a high brick base, long white stairs
  [-2138.8, -2257.4, '60j31501500-3200-5-3g4--00--2', { high: 11.2 }], // 1847 W Melrose: corner house, tan base, dark window frames, white corner turret
  [-2181.5, -2257.2, '10j1c413650-0524-4-3g01-00--1', { gable: [5.9, 10, 92] }], // 1907 W Melrose: massive brick chimney at the right, long wooden stairs
  [-2158.2, -1896.6, '10u23412650-0240-4-3g11-00--2'], // 1900 W Nelson: white picket fence, white porch railing
  [-2164.9, -1849.9, '20022412550-12-004-3g00-00--1'], // 1903 W Nelson
  [-2172.8, -1851.1, '10o22410550-18-0-4-3g0--00--3'], // 1907 W Nelson: red leaved tree before it
  [-2156.9, -1847.2, '10q26500550-02-4-4-3g20-00--3', { gable: [7.4, 9.5, 91] }], // 1901 W Nelson St: dark panel strip beside tan brick
  [-2123.4, -1695.1, '200227--550-0--004-3g00-00---'], // 1852 W Oakdale: tall dark glass between brick walls, high hedge
  [-2152.4, -1695.8, '20021712300-020004-3g1--10--2'], // 1900 W Oakdale: former shop front closed with pale boards
  [-2161.5, -1696, '20023711321-022104-3g1--00--2'], // 1904 W Oakdale: small porch with pointed roof, pale stone band
  [-2169.3, -1696.1, '20422412650-080004-3g00-10--1', { upper: 0x8f9190 }], // 1906 W Oakdale: arched entrance at the right, grey boards above
  [-2063.9, -3083.7, '20027702370-0--504-3f0--00--2'], // 1809 W Patterson: patterned brick band below the parapet, beside an alley
  [-2075.5, -3066.6, '20129010021-181404-3f0--00--4'], // 1817 W Patterson: wooden stairs, black iron fence
  [-2084.2, -3067.2, '20426010021-186504-3f0--00--4'], // 1819 W Patterson: striped metal awning over the door, wooden stairs
  [-2092.1, -3067, '20028000021-182404-3f0--00--4'], // 1821 W Patterson: green wooden porch and stairs
  [-2097.9, -3120, '60j22505500-22-0-4-3f0--00--2'], // 1822 W Patterson: modern, white box overhanging dark ground floor, tall glass at the right
  [-2099.7, -3070.8, '10o18413650-1824-4-3f01-20--1'], // 1825 W Patterson: small pointed porch roof with green trim, wooden stairs
  [-2110.1, -3119.3, '30d37300021-1220-4-3f0--00--4'], // 1826 W Patterson: rough stone blocks, yellow wooden porch and cornice
  [-2106.6, -3066.4, '30d29500040-1824-4-3fg--00--4'], // 1827 W Patterson: curved parapet above a black cornice, wide concrete stairs
  [-2115.3, -3072.3, '20125312330-080404-3fh--00--2'], // 1829 W Patterson: stepped battlement parapet, door at ground level
  [-2116.8, -3109.9, '20135312330-281404-3fh--00--2'], // 1830 W Patterson: white hood over a door at ground level, stair windows above
  [-2123.2, -3068.9, '20138010021-182504-3f0--00--4'], // 1833 W Patterson: broad pale stone bands, spruce beside it
  [-2132.7, -3110.5, '10k26410650-0240-4-3f21-20--2'], // 1834 W Patterson: small pointed gable over the stairs, white porch with lattice
  [-2132.4, -3066.6, '20122010350-0--004-3f0--00--4'], // 1835 W Patterson: middle panel of tan stone with paired windows
  [-2140.2, -3109.9, '10j2a500550-2824-4-3f00-00--4', { gable: [7.4, 10.6, 91] }], // 1836 W Patterson: smooth white panels on the bay, black roof edges, double gable
  [-2151, -3058.7, '40041703330-020004-3f0--10--5', { round: true }], // 1837-1843 W Patterson: battlement parapet at the left, tall stair window panel
  [-2203.5, -3113.9, '20428010021-123504-3f0--00--4'], // 1906 W Patterson: broad pale stone band under the cornice, wide stairs
  [-2202.7, -3068.6, '20028002050-020405-3f0--10--4', { high: 9.9 }], // 1907 W Patterson: tall black windows, dark flat overhanging roof edge
  [-2212.2, -3116, '30d28010021-1224-4-3f0--00--4'], // 1910 W Patterson: smooth stone front, dark red wooden stairs
  [-2211.7, -3069.8, '10p27410650-1840-4-3f41-00--4', { gable: [7, 10.7, 92] }], // 1911 W Patterson: shingles in the gable, white porch and stairs
  [-2221, -3112.9, '20028000021-123404-3f0--00--4'], // 1912 W Patterson: black porch roof, grey stairs between brick walls
  [-2220.3, -3066.2, '200270-00122182404-3f0--00--4'], // 1913 W Patterson: yellow painted cornice and frames, wooden stairs
  [-2230.5, -3118.3, '20028010021-123404-3f0--00--4'], // 1916 W Patterson: white porch roof, grey stairs between brick walls
  [-2239.7, -3109.9, '10n27410650-0290-4-3f21-20--3', { gable: [7, 10.4, 91] }], // 1918 W Patterson: small square gable window, dark screened porch
  [-2238.9, -3067.6, '20227100021-181504-3f0--00--4'], // 1919 W Patterson: grey stone bands, dark metal hood over the door
  [-2249, -3109, '10s27411650-0240-4-3f11-20--2'], // 1922 W Patterson: round ornament in the gable, small pointed gable over the porch
  [-2247.6, -3069.4, '10p26411650-0840-4-3f11-00--2', { gable: [7, 10.3, 91] }], // 1923 W Patterson: white shingles in the gable, white porch
  [-2258.1, -3110, '203290020500020505-3f00-10--3', { high: 8.801 }], // 1924 W Patterson: broad limestone bands, brown shingled roof, tall black windows
  [-2257.1, -3066.3, '10n25412650-1800-4-3f41d00--2'], // 1925 W Patterson: shingled gable, wide lower window, black door
  [-2265.3, -3067.7, '10l17410650-1214-4-3f01-00--1'], // 1927 W Patterson: tall narrow evergreen before the front, iron fence
  [-2267.6, -3109.4, '10v28411650-1840-4-3f40-00--4'], // 1928 W Patterson: tall white glazed bay under its own gable, white porch
  [-2275.3, -3065.2, '10q27410650-1840-4-3f4--21--4', { hip: [7.7, 11.9, 92] }], // 1929 W Patterson: white porch with lattice, small pointed gable over the stairs
  [-2276.1, -3107.1, '10j18410650-1240-4-3f01-00--3', { gable: [5, 9.6, 91] }], // 1930 W Patterson: dark blue roof edges and stairs, white porch with lattice
  [-2293.7, -3108.6, '10o17411650-0840-4-3f04-00--1'], // 1936 W Patterson: ornate frame round the gable window, white porch and stairs
  [-2293.7, -3067, '10o28412650-222c-4-3f00-20--1', { gable: [7.4, 10.1, 92] }], // 1937 W Patterson: dark green upper boards, grey stone base, gabled porch, arched window
  [-2312.6, -3059.7, '10m28410650-1804-4-3f01010--4'], // 1943 W Patterson: shingled skirt roof between floors, red door and stairs
  [-2124.5, -3115.7, '10o29402650-0824-4-3f11-20--2', { gable: [7.3, 9.1, 91] }], // 1832 W Patterson Ave: white panelled ground floor, black gabled porch
  [-2229.6, -3063.8, '10j27502550-022c-4-3f10-00--2', { gable: [7.2, 9.5, 91] }], // 1917 W Patterson Ave: smooth white gable, black metal porch roof, stone base
  [-2285.3, -3112.3, '20829502050-022404-3f10-00--2', { gable: [7.6, 9.2, 91] }], // 1934 W Patterson Ave: speckled pale brick, steep gable, black porch roof
  [-1871.2, -2411.9, '20329001021-020404-380--10--4'], // 1736 W School: thick limestone window frames, iron fence with brick posts
  [-1999.7, -2420.2, '10r11413600-0--0-4-020--00--2'], // 1800 W School: low garage, white roof edge, garage door on the side at the alley
  [-1889.8, -3182.6, '20037010021-0--404-3f2--80--2', { round: true }], // 1735-1737 W Waveland: open corner porches at right on all floors, glass block basement
  [-1934.3, -3177.3, '10j19411650-2214-4-3d01-20--1', { gable: [5.4, 9.2, 91] }], // 1751 W Waveland: small shed roof over the door, white stair rails
  [-2105.7, -3210.9, '20611003550-080000-3f0--00--3'], // 1830-1836 W Waveland: low utility building, small vents under the eave, stone door frame
  [-2121.6, -3215.3, '20611003550-050000-3f0--00--3'], // 1838 W Waveland: low utility building, small vents under the eave, stone door frame
  [-2118.9, -3168.5, '10k27410650-0840-4-3f2-001--2', { hip: [7, 10.3, 93] }], // 1839 W Waveland: large gabled dormer, red door, white wooden stairs
  [-2132.6, -3212.1, '20035702321-050404-3f0--10--3', { round: true }], // 1842-1844 W Waveland: stone arch over the middle stair windows
  [-2129.5, -3168.3, '10n37411650-0840-4-3f10-00--2'], // 1843 W Waveland: arched window at top, brown porch with lattice, red stairs
  [-2152.3, -3207, '20037012350-0--404-3g0--00--4', { round: true }], // 1848-1850 W Waveland: small square windows at the right, small curved parapet gable
  [-2151.6, -3169.8, '20032710021-1--104-3g0--00--5', { round: true }], // 1849-1851 W Waveland: large corner block, chimney at the left, brick bands
  [-2194.6, -3162.8, '20726111330-180404-3fh--00--3'], // 1905 W Waveland: battlement parapet, entrance set back in a side wing
  [-2204.8, -3211.5, '30d29010021-1224-4-3f0--40--4'], // 1906 W Waveland: rough stone blocks, stone balustrade over the porch
  [-2203.7, -3162.5, '20726111330-180404-3fh--00--4'], // 1907 W Waveland: battlement parapet, entrance set back in a side wing
  [-2214.3, -3214.9, '10p27410650-3220-4-3f0--01--4', { hip: [7, 11, 91] }], // 1910 W Waveland: small dormer, pointed roof over the bay, large evergreen
  [-2212.6, -3164.5, '30d28010070-3824-4-3f0--20--4'], // 1911 W Waveland: small pointed roof over bay, stone porch with balustrade
  [-2223.6, -3214.1, '10j27410650-1220-4-3f0--01--4'], // 1912 W Waveland: small dormer, grey stairs
  [-2222.7, -3168.6, '10j27410650-0840-4-3f0--21--4', { hip: [7, 8.9, 91] }], // 1913 W Waveland: dormer with arched window, ornament in porch pediment, green stairs
  [-2232.8, -3212.4, '10v26210650-3440-4-3f41-20--4'], // 1916 W Waveland: turret with tall pointed slate roof, wide porch
  [-2231.7, -3166.8, '10j27410650-1840-4-3f40-00--3', { gable: [7, 10.1, 92] }], // 1917 W Waveland: steep narrow gable at right, dark roof, blue grey stairs
  [-2241.7, -3218.8, '20128000021-122804-3f0--00--4'], // 1918 W Waveland: square pale porch posts, stone base
  [-2240.1, -3167.8, '20725012030-180404-3fh--00--4'], // 1919 W Waveland: patterned brick, battlement parapet, wing with door set back
  [-2251.1, -3209.4, '10p26410650-1444-4-3f4--01--4'], // 1922 W Waveland: dormer with flared roof, white porch and stairs
  [-2249, -3166.4, '30d28010021-3824-4-3fg--40--4'], // 1923 W Waveland: pointed turret cap with finial, stone balustrade over porch
  [-2260, -3212, '10j28501550-2214-4-3f00-00--2', { gable: [7.1, 10.6, 91] }], // 1924 W Waveland: double gable with black edges, black metal hood, dark brick base
  [-2258.5, -3159.6, '20023001330-180014-3fh--00--4'], // 1925 W Waveland: battlement parapet, stone diamonds, wing with door set back
  [-2269.1, -3211.7, '20b29400550-051404-3f21-00--3'], // 1928 W Waveland: oval window in the steep left gable, dormer at the right
  [-2267.9, -3160.5, '30d29000070-1824-4-3f0--00--4'], // 1929 W Waveland: smooth stone, columned porch with solid balcony, wide stone stairs
  [-2278.3, -3206.5, '10s26412650-1540-4-3f4--01--1'], // 1930 W Waveland: small bowed upper window, dormer, pink stairs
  [-2276.9, -3165.2, '30d2800002131840-4-3f4--00--3'], // 1931 W Waveland: curved white wooden porch with lattice, balustrade in parapet
  [-2286.2, -3166, '20028001050-022404-3f1--00--2'], // 1933-1935 W Waveland: two front gables with dark trim, brick chimney at right
  [-2287.2, -3216.6, '20727100021-122404-3f0--00--4'], // 1934 W Waveland: dark porch roof, white stairs
  [-2297.2, -3208.7, '10q29410650-082c-4-3f00-00--4'], // 1936 W Waveland: white panelled bay, small pointed porch, stone base
  [-2296.1, -3164.5, '10k27410650-3824-4-3f0--01--3', { hip: [7.2, 11.1, 92] }], // 1937 W Waveland: corner turret with pointed cone roof, small dormer
  [-2305.6, -3218.3, '204293000122123d04-3f0--00--4'], // 1938 W Waveland: rough stone base, bands of stone between floors
  [-2305.1, -3159.7, '10n28410650-1854-4-3f01-00--4', { gable: [7.8, 11.9, 91] }], // 1939 W Waveland: open porch on second floor, ornament in porch pediment
  [-2315.5, -3210.6, '2002c010021-12240c-3f0--20--4'], // 1942 W Waveland: black pointed porch roof, high dark stairs
  [-2314.4, -3159.5, '10j28410650-1851-4-3f01-00--4'], // 1943 W Waveland: dark red shingle bands between floors, open upper porch
  [-2428.5, -3215.2, '30d28010070-1824-4-3f0--00--4'], // 2014 W Waveland: battlements over the bay, rough stone blocks, wooden stairs
  [-2427.6, -3164.7, '10o29410650-1825-4-3f01-00--4'], // 2015 W Waveland: striped awning over porch window, lattice, beside an alley
  [-2438.3, -3215.5, '30d28000070-1214-4-3f0-f00--4'], // 2018 W Waveland: battlements over the bay, rough stone blocks, wooden door
  [-2435, -3164.6, '20425011050-020604-3f00a00--2', { gable: [7, 9.7, 91] }], // 2019 W Waveland: white shutters, stone quoins, white door with stone surround
  [-2446.5, -3209.7, '30d28010070-1224-4-3f0--00--4'], // 2020 W Waveland: white porch column, stone urns by the stairs
  [-2443.3, -3164, '10u26410650-3824-4-3f0--00--4', { hip: [6.9, 10.5, 90] }], // 2021 W Waveland: turret with tall cone roof, white vertical trim
  [-2455.3, -3209.6, '30d29000070-1224-4-3f0--00--4'], // 2022 W Waveland: battlements over the bay, white stair rails
  [-2450.8, -3165.7, '10v2a410650-1825-4-3f01-00--4', { gable: [7.4, 9.9, 91] }], // 2023 W Waveland: shingle band between bay floors, long white stairs
  [-2458.5, -3165.3, '10t29412650-2224-4-3f01-00--1'], // 2025 W Waveland: two gables, white panel between window groups, corner house
  [-2472.7, -3208.9, '10o27410650-1420-4-3f01-00--4', { gable: [7, 11.1, 93] }], // 2028 W Waveland: white porch and stairs, side bay at the right
  [-2481.6, -3209.8, '30d28000070-1224-4-3f0--00--4'], // 2032 W Waveland: battlements over the bay, rough stone blocks, iron fence
  [-2490.2, -3208.6, '30d28010070-1220-4-3f0--00--4'], // 2034 W Waveland: battlements over the bay, porch on white columns, dark stairs
  [-2494.9, -3165.5, '10x28610650-1854-4-3f01-80--4', { gable: [7.6, 11.5, 91] }], // 2037 W Waveland: open upper porch, unpainted wooden posts, glass block basement
  [-2499.9, -3210.1, '20828000050-022404-3f01-00--5', { gable: [7.5, 11.2, 93] }], // 2038 W Waveland: cross gable at right with dark trim, small arched dormer at left
  [-2503.6, -3159.7, '30f29700021-182d-4-3f0--00--4'], // 2041 W Waveland: pale stone base and band, wide stairs at right
  [-2512.5, -3210.9, '209280010210022504-3f11-00--2', { high: 8.701 }], // 2042 W Waveland: slate mansard with two arched dormers, pale stone bands
  [-2521.1, -3209, '20028010021-181c04-3f0--80--4'], // 2044 W Waveland: rough stone base, glass block basement window, low iron fence
  [-2521.7, -3162.5, '10m17411650-0840-4-3f01-00--1'], // 2045 W Waveland: evergreen before the front, orange wooden stairs
  [-2529.8, -3209.2, '20028010021-122404-3f0--00--4'], // 2046 W Waveland: white porch with railed balcony on top, white stairs
  [-2530.9, -3161.9, '20127000021-080404-3f2--00--3'], // 2049 W Waveland: heavy limestone window surrounds, stone door frame
  [-2539.2, -3213.7, '30d27000021-1224-4-3f0--00--4'], // 2050 W Waveland: rough stone blocks, dark porch roof with lights
  [-2539.2, -3159.8, '20028000021-123c05-3f0--00--4', { high: 8.9 }], // 2051 W Waveland: flat porch roof with wide eave, stone base
  [-2586.6, -3163.2, '20035310321-180504-3f0--10--4'], // 2101 W Waveland: dark brick ground band, narrow stone door frame
  [-2601.7, -3204.6, '10o28410650-1240-4-3f43-00--4'], // 2104 W Waveland: white porch across front, side stairs, triple window in gable
  [-2596.2, -3158.7, '10o28411650-0824-4-3f01-00--2', { gable: [8.5, 12.4, 91] }], // 2105 W Waveland: dark roof between floors, stone porch pier, iron fence
  [-2604.8, -3154.2, '10m28410650-1824-4-3f01-00--4'], // 2107 W Waveland: shingles in gable, dark skirt roof, stairs that turn
  [-2614.1, -3161.6, '10m18412650-1820-4-3f01-00--1'], // 2111 W Waveland: shingles in gable, white columns, wide white stairs
  [-2623.7, -3208, '10o29410650-1220-4-3f01-00--4'], // 2112 W Waveland: white stairs, narrow window in the gable
  [-2623.1, -3161.6, '10p28402650-2224-4-3f00-00--2'], // 2113 W Waveland: front gable at right, chimney at right, black iron fence
  [-2632.3, -3211.3, '10o28410650-1224-4-3f01-20--4'], // 2114 W Waveland: deep flared gable, small pediment on porch, brick porch base
  [-2639.8, -3205.7, '10p19410650-1224-4-3f01-00--2', { gable: [5.6, 9.6, 92] }], // 2118 W Waveland: white fretwork in gable peak, flower box under bay window
  [-2641.5, -3158.2, '10o18412650-0820-4-3f01-20--1'], // 2119 W Waveland: clipped gable, fan ornament in porch pediment, grey stairs
  [-2647.6, -3203.9, '10j234-3550-0200-4-3f00400--1', { gable: [6.3, 8.7, 89] }], // 2120 W Waveland: upper floor new and unclad, green door, double gable
  [-2650.8, -3159.5, '10q28412650-222c-4-3f01-00--2'], // 2121 W Waveland: white front gable, pale stone base, porch post on stone
  [-2655.3, -3207.5, '10k18411650-1224-4-3f01-20--1', { gable: [4.9, 8.6, 96] }], // 2122 W Waveland: clipped gable peak with shingles, gabled porch, tall brick chimney
  [-2663.3, -3203.6, '10o17411650-0240-4-3f01-00--1', { gable: [5, 8.3, 91] }], // 2124 W Waveland: low cottage, wide porch roof, concrete stairs
  [-2670.5, -3203.8, '10l17211650-0240-4-3f01-20--1'], // 2128 W Waveland: small pediment on porch roof, vine on porch post
  [-2677.7, -3204, '10j26411650-0520-4-3f01-00--2'], // 2130 W Waveland: dark shutters, white chimney at left, white stairs
  [-2685.6, -3205.2, '10n28410650-0244-4-3f24-00--3'], // 2132 W Waveland: round window in gable, white porch rail, chimney at right
  [-2693.4, -3205.5, '20027300021-122404-3f0--20--4'], // 2134 W Waveland: porch with white pediment on brick posts
  [-2700.9, -3205.5, '20027300021-122404-3f0--20--4'], // 2136 W Waveland: dark gabled porch, wide concrete stairs
  [-2708.6, -3203.7, '20418411650-024404-3f01-00--1', { gable: [4.9, 8.1, 91] }], // 2140 W Waveland: brick cottage, shingled steep gable, white porch cornice
  [-2717.1, -3163, '10y18410650-0820-4-3f01a00--1'], // 2143 W Waveland: white door, purple stair rails, large tree in front
  [-2725.4, -3203.5, '10l18411650-2224-4-3f01-20--1', { gable: [4.6, 8.3, 91] }], // 2146 W Waveland: white shutters, boxed picture window, gabled porch, white stairs
  [-2735, -3201.8, '20225002050-080004-3f10-10--2', { gable: [7, 10.2, 91] }], // 2148 W Waveland: dark steep roof with gable at right, terrace before french windows
  [-2754, -3200.5, '10m-2211650-0840-4-3f1--20--2'], // 2154 W Waveland: two gabled dormers in reddish shingle roof, cream porch rail
  [-2761.5, -3199.5, '10q26410650-0800-4-3f2--12--3', { hip: [7, 8.7, 91] }], // 2156 W Waveland: hipped dormer, stone veneer under wide front window
  [-2998.8, -3162.1, '20b26401570-020005-3f0-d00--1', { high: 10 }], // 2305-2307 W Waveland: painted eye on the wall, small black balcony at door
  [-3101.1, -3187.5, '20622111530-0--004-3f0--00--2'], // 2334-2336 W Waveland
  [-2464.5, -3211.9, '10j2a502550-0214-4-3f01d00--3', { gable: [7.4, 9.2, 91] }], // 2026 W Waveland Ave: small dormer, black metal door roof, dark brick base
  [-2632.1, -3155.5, '20b22402550-020004-3f1-e00--2', { hip: [7, 9.2, 91] }], // 2115 W Waveland Ave: dark roof, brown door, large square window
  [-2715.5, -3206.9, '60j22502550-2804-4-3f0--11--2', { hip: [6.7, 10.5, 93] }], // 2142 W Waveland Ave: small dormer, dark brick base, stairs along the front
  [-2138.7, -3166.3, '20a33005021-180104-3f0--10--2'], // 1845 W Waveland Ave 1: pale stone bands, balcony on top of the bay
  [-2512.7, -3157.8, '30f29710021-182c-4-3f0--20--4'], // 2043 W Waveland Ave 1: white columns, carved pediment over porch, grey stone base
  [-2155.6, -1797.7, '10j27112650-0--4-4-3804-00--1', { gable: [6.9, 8.4, 91] }], // 1900 W Wellington: round window in gable, arched trim over large window
  [-2163.9, -1793.9, '10j29402650-0214-4-3811-00--2'], // 1902 W Wellington: white all over, iron stair rail and fence
  [-2171.5, -1795.5, '10t17411650-12-4-4-3801-00--1', { gable: [4.8, 8.9, 91] }], // 1906 W Wellington: white peaked boards in gable, black shutters, flower boxes
  [-2170, -1747.8, '10j29410650-08-0-4-3820-00--2'], // 1907 W Wellington: white balcony on upper floor, white stairs, brick fence posts
  [-2179.2, -1794.2, '10j25400650-0220-4-3820c00--3'], // 1908 W Wellington: grey door, shed porch roof, iron fence
  [-2178.1, -1749.6, '10q284--6---0854-4-380-000---'], // 1909 W Wellington: open white porch on second floor, red door, iron fence
  [-2186.7, -1792.4, '10t18410650-1424-4-3800-00--3'], // 1910 W Wellington: white stairs with lattice, flower boxes
  [-2192.9, -1750.8, '10p28405550-0240-4-3800-00--1'], // 1915 W Wellington: big arched upper window, three arched openings below, white stairs
  [-2201.8, -1794.7, '30d22010000-0220-4-382--00--2'], // 1916 W Wellington: tan brick parapet above rough stone front
  [-2200.8, -1750.6, '10j29410650-0855-4-3801-00--2'], // 1917 W Wellington: open upper porch, shingle band between floors
  [-2217.1, -1795.7, '20022011050-080005-381--10--2', { high: 8.6 }], // 1920 W Wellington: round window in stepped gable, tall gridded window, stone buttresses
  [-2223.8, -1748.9, '10q29412650-08-0-4-3801-00--1'], // 1923 W Wellington: black stairs at right, iron fence, slim tree in front
  [-2224.6, -1793.7, '20422000021-120005-380--00--4', { high: 8 }], // 1924 W Wellington: french window with small balcony at left, brick fence posts
  [-2240, -1797.2, '10j18411650-2210-4-3801-20--1', { gable: [4.9, 9.1, 90] }], // 1928 W Wellington: steep gable with triangular pane above window, gabled hood
  [-2238.9, -1747.8, '20b22410550-0--004-3821-00--2', { gable: [7, 10.5, 91] }], // 1929 W Wellington: steep gable, green gutter ends
  [-2247.8, -1793.1, '10j17410650-0540-4-3801000--1'], // 1930 W Wellington: black shutters, red door, lattice under porch, stairs sideways
  [-2255.5, -1790.9, '10u19410650-02-4-4-3801-00--1'], // 1934 W Wellington: long white stairs at left, white corner boards
  [-2262.8, -1794.3, '10n27412550-0240-4-3800-00--1'], // 1936 W Wellington: half round window over upper windows, white porch rail
  [-2269.8, -1750.4, '10o2a112650-0804-4-3814a00--2'], // 1939 W Wellington: arched window in gable, white double door with transom
  [-2277.3, -1748.8, '10l1a415650-1804-4-3801000--1'], // 1941 W Wellington: red door, concrete stairs on brick, pointed gable window
  [-2285.8, -1792.2, '10v17411650-0241-4-3801-00--1'], // 1942 W Wellington: striped metal awning on gable window, lattice under porch
  [-2285.2, -1749.3, '10y28410650-0840-4-3820-20--3'], // 1943 W Wellington: shingle front, gabled porch entry, white stairs
  [-2407.3, -1738.2, '10q27411650-0840-4-3810-00--2', { gable: [7, 9.7, 91] }], // 2019 W Wellington: double gable, metal porch roof, white tapered posts
  [-2416.4, -1748.6, '10u-6411650-1828-4-380--20--1', { gable: [6, 10.2, 91] }], // 2021 W Wellington: cream bay on stone base, gabled porch, iron fence
  [-2485.7, -1744.9, '10o26410650-0220-4-382--20--2', { hip: [6.8, 8.1, 91] }], // 2041 W Wellington: gabled porch, white stairs sideways, dark lattice
  [-2476.7, -1747, '10n2821261230224-c-381--40--2'], // 2043 W Wellington: balcony with rail over porch, bracketed cornice
  [-2600.9, -1745.2, '10r21410650-0200-c-3821a00--2'], // 2115 W Wellington: white double door at the left corner, no porch
  [-2623.8, -1744.3, '10u31411600-0811-5-380--20--1', { high: 10.1 }], // 2123 W Wellington: small white gabled hood, white band under top floor
  [-2632.1, -1787.8, '200-20---00-0--004-380--00---'], // 2124 W Wellington: narrow brick house on a corner lot behind trees
  [-2630.4, -1740.1, '20435000250-083404-3820-00--2', { high: 10.4 }], // 2125 W Wellington: recessed balconies at left on all floors, arched brick entry porch
  [-2638.7, -1745.1, '10o17411650-08-4-4-3800-00--1'], // 2127 W Wellington: small dark cottage behind trees and iron fence
  [-2646.5, -1745, '10j26410650-12-1-4-3801-00--3', { gable: [8, 11.9, 92] }], // 2131 W Wellington: blue green shingle bands on bay, white picket fence
  [-2657.5, -1744.9, '30c282------0814-4-380--00---'], // 2133 W Wellington: white stone front, metal stairs at right, iron fence
  [-2666.7, -1784.3, '10k-24--6---0-40-4-380--00---'], // 2136 W Wellington: white porch rail with lattice, iron fence
  [-2674.4, -1784.2, '10o26412650-0814-4-3810a20--2', { gable: [6.7, 9.2, 91] }], // 2138 W Wellington: small red gabled hood on brackets, white door
  [-2689.2, -1783.8, '10p25412650-0848-4-3810020--2'], // 2142 W Wellington: red door, pediment on porch roof, dark stone base
  [-2696.6, -1784.7, '10k22610650-0220-4-3820020--3'], // 2146 W Wellington: green boards divide the wall, small gabled porch, red door
  [-2726.4, -1791, '20912111500-0--004-380--00--2'], // 2156 W Wellington: long low wall, darker brick base
  [-2802, -1738.3, '20031010050-086104-3821-00--2', { gable: [10, 12.6, 92] }], // 2215 W Wellington: stone bands, ornament in gable peak, round awning, arched door
  [-2845.2, -1740.7, '10j28412650-0804-4-3801000--1'], // 2229 W Wellington: red door, painted brick base, iron fence
  [-2860.3, -1781.4, '10n184--650-0240-4-3801-00---'], // 2234 W Wellington: white wooden stairs, tan porch roof, tree in front
  [-2862.9, -1741.5, '10n183--650-0844-4-3801-00---'], // 2235 W Wellington: dark porch roof and posts, concrete stairs
  [-2868.7, -1782.9, '204123---50-0-4004-3800-00---'], // 2236 W Wellington: deep brick porch across the front
  [-2872.7, -1736.4, '10v28412650-282c-4-3800-00--2'], // 2237 W Wellington: two gables, white grid boards, pale stone base
  [-2876.5, -1782, '10x16411650-0224-4-3801e20--1'], // 2238 W Wellington: steep gabled porch, brown door, triple window at right
  [-2882.3, -1736.5, '10t28412650-222c-4-3800-00--2', { gable: [7.1, 9.1, 91] }], // 2243 W Wellington: two gables, white grid boards, pale stone base
  [-2891.7, -1787.4, '10n26412650-2814-4-3801-00--2'], // 2244 W Wellington: tall window grid through both floors, shingles in gable, white terrace
  [-2154.4, -1745.8, '5052-4100--232-102-384--00e-2'], // 1903 W Wellington Ave: white corner turret, boarded brown shop front, pink stone bands
  [-2232.4, -1797.6, '10j-6412650-1210-4-380--20--1', { gable: [5.9, 9.5, 91] }], // 1926 W Wellington Ave: pointed window in gable, small gabled hood over door
  [-2146.9, -1451.6, '10j-34--6---0240-4-3g0--00---'], // 1901 W Wolfram: long porch with white rail, brown stairs
  [-2156.9, -1491.1, '30c22200130-0--0-4-3g2--00--3'], // 1904 W Wolfram: smooth stone front, red brick side wall
  [-2155.5, -1444.8, '10s244--650-0240-4-3g00e00---'], // 1905 W Wolfram: cream lower floor, white porch railing, brown door
  [-2163, -1441.7, '10j22413550-0--0-4-3g00-00--1', { gable: [7, 9.5, 91] }], // 1907 W Wolfram St: steep grey roof, three joined windows below
]);
