import { photos } from './photo';

/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */
export const seen = photos([
  [-313.7, -2839.2, '201-1003521-0--004-3d0--80--1'], // -: one glass block window, pale stone corners
  [-332.4, -2957.2, '20046105500-020404-3e1--10--2'], // -: deep balconies between two tall brick piers, roof terrace
  [-586.9, -3389.2, '10q22410650-0--0-0-3f21-00--3', { gable: [7, 9.2, 1] }], // -: white gable rises behind a flat grey front, finial on top
  [-656.7, -3412.3, '10y-13--550-0--0-4-3f0--00---'], // -: low garage on an alley, shallow shingled roof
  [-656.9, -3163.5, '60u--4--500-05-0-2-3f0--007--'], // -: small blue pavilion with raised sign box, flags on roof
  [-702.5, -3244, '500--5---50-05-00212x0--00dd-'], // -: low pavilion under a black tent roof between taller houses
  [178.1, -2399.6, '20039000021-080404-3d2-e00--3'], // -: top floor set back behind stone balustrade, garage under the house
  [341.3, -2317.4, '20437505500-080404-3d0--10--1', { high: 13.6 }], // -: deep dark balconies on every floor between brick side walls
  [395.3, -2837.6, '30c-3250521-2204-4-3d0--00--6', { high: 13.6 }], // -: top floor of red brick over pale stone, tall narrow piers
  [405.3, -2814.3, '200380000123120c04-3d0-d00--6'], // -: carved stone door frame, stone base, wide round bay in middle
  [116.5, -2556.4, '20b46000500-080404-3d2-g10--3', { high: 13.4 }], // 742 Buckingham 3: balconies stacked in a cream brick strip at right
  [-530.6, -3611, '202250100122180404-3f0-d00--4'], // 3847 N Alta Vista Terrace: wide round roof over the bay with red finial, carved door frame
  [413.6, -2662.8, '209415025---050004-3d0-g10--2', { high: 13.6, round: true }], // 3423 N Broadway: long thin grey bricks, dark recessed ground floor
  [391.4, -2711.4, '20735000021-050404-3d0-d00--7', { round: true }], // 3435-3441 N Broadway: small balcony over the middle door, hedge and iron fence
  [385.7, -2743.2, '40131010021-0-0804-3d0-a00--7', { round: true }], // 3443 N Broadway: pale stone frames round all windows, stone base
  [291.9, -2846.1, '60y--415500-08-0-22381--00a-2'], // 3500-3506 N Broadway: long low corner store with a wide glass strip
  [286.9, -2866.8, '5063-610012112-002-374--00d-9', { sells: 'gallery', round: true }], // 3508-3516 N Broadway: row of stepped and pointed gables with green caps
  [231.8, -2887.6, '40735100500-080604-382-d80--3', { kind: 'courtyard' }], // 3518-3530 N Broadway: raised brick quoins at the corners, glass blocks at the basement
  [262.2, -2916, '40741001021-050004-370--00--7', { round: true, kind: 'courtyard' }], // 3534-3540 N Broadway: ground floor of red brick below yellow brick
  [107.3, -3254.5, '504--305500-0--002-380--00--2'], // 3700-3704 N Broadway: low pavilion, steel pyramid frame on the roof
  [-366.1, -2757.1, '612117--500-0500-4-3e0-e00---'], // 3455 N Clark: long bare painted wall
  [-381.5, -2798.4, '60p--705500-08-1-222x0--002-1'], // 3461 N Clark: painted blocks, thin red band over window
  [-666.2, -3175.1, '509--1005---05-00213f2--00d-2'], // 3658 N Clark: plain painted wall, darker grey ground floor
  [-668.3, -3182.9, '50a--500500216-00213f4--00d-4'], // 3660 N Clark: all painted black, ivy round the shop front
  [-672, -3198.3, '5002-6---00-08-00213e0--00-0-'], // 3664 N Clark: iron balcony under green awning, terrace on the roof
  [-703.8, -3253, '5003-012040-05-00212x0--00ed4'], // 3710-3712 N Clark: round gable in the middle, raised ends, stone door arch
  [-714.3, -3263.4, '50a--512500-02-00212x0--00d-1'], // 3714 N Clark: dark painted brick, row of lamps at the top
  [-714.8, -3275.6, '5003-711500-05-00222x0--00dd4'], // 3716-3720 N Clark: plain flat brick wall
  [-662.5, -3290.3, '80511315500-020004-2x0-g10--6', { round: true }], // 3721 N Clark: long low modern block with a flagpole
  [-721.3, -3285.5, '5073-010340318-00212x4--00d-4'], // 3722 N Clark: low curved parapet with ornament panel
  [-725.4, -3296.6, '500--011140-05-00212x0--00d-4'], // 3724-3726 N Clark: small round gable in the middle of the parapet
  [-684.5, -3310.9, '20521411500-020004-2x1--90--2'], // 3727 N Clark: glass block window below, plain dark brick
  [-695.5, -3318, '5033-002030-05-00222x0--00dd3'], // 3729-3733 N Clark: ornate brick piers, stone door frame
  [-704.6, -3336.3, '10z--4--500-05-0-222x0--0000-'], // 3737 N Clark: hot dog stand, huge red sign with bulbs, parasols on terrace
  [-750.4, -3344.4, '20121010012208000c-3d0-d00--9'], // 3740-3742 N Clark: long low corner row
  [-719.2, -3352.8, '5003-010012312-002c2x4--00d04'], // 3743-3745 N Clark: pale cornice with brackets at the ends
  [-715, -3368.3, '4034-018021-02-102b2x0--00--4'], // 3747-3751 N Clark: striped brick piers, iron railings before all upper windows
  [-799.7, -3416.8, '506--001040-08-002-3d1--00e-2'], // 3772 N Clark: closed brown shutter over the shop, round top of parapet
  [-599.2, -3269.1, '20348008221-080405-3f0-d00--3', { high: 13 }], // 3711 N Clifton: round arched windows with iron balconies on every floor
  [-599.8, -3276.6, '203390082---080404-3f0-d10--3'], // 3713 N Clifton: all windows arched with pale stone, iron railings before them
  [-645.5, -3331.4, '10o27410650-1824-4-3f01e20--4'], // 3732 N Clifton: darker grey boards at right, small gabled porch
  [-641.9, -3342.6, '30e3500001211404-4-3f0-d00--8'], // 3734-3736 N Clifton: round arched stone door, pale green metal cornice
  [-652, -3354.4, '201370--0---020c04-3f0-d00---'], // 3738 N Clifton: stone base and corners
  [-648.9, -3383.8, '20021000050-185004-3f01d00--4'], // 3748 N Clifton: iron balconies over the door and on top of bay
  [-653.1, -3392.1, '20045010050-180c04-3f00g00--4', { high: 13.4 }], // 3752 N Clifton: pair of small windows in the brick gable, stone base
  [-653.2, -3399.8, '20035010050-180404-3f02a10--4', { gable: [11.5, 14.7, 1] }], // 3754 N Clifton: pale stone surround of the door reaching to the second floor
  [-603.2, -3405.9, '20045018030-080005-3f0-g00--2', { high: 13.901 }], // 3757 N Clifton: stone balustrade on the third floor, iron balconies
  [-601.1, -3413.2, '20044010050-180c04-3f00g00--4', { gable: [12.3, 13.9, 3] }], // 3759 N Clifton: pair of small windows in gable, stone base
  [-599.4, -3352.8, '10j-97--650-02-4-4-3f0--00---', { gable: [8.9, 12.6, 1] }], // 3739 N Clifton Ave: small old cottage behind a tree with ivy
  [198.5, -2648.4, '20737000021-0--404-3f2--00--3'], // 3400-3404 N Elaine Place: dark painted base, open porches at the right corner
  [246.8, -2653.4, '40437000500-160404-3f0--10--4'], // 3407-3409 N Elaine Place: courtyard building with rounded corners, arched stone entrance
  [230.8, -2685.5, '40735010530-120404-3f0-e80--a'], // 3411-3415 N Elaine Place: glass block windows over the doors, three slanted bays
  [147.6, -2693.8, '4043700001201--504-3f0--00--5', { kind: 'courtyard' }], // 3414-3424 N Elaine Place: striped brick ground floor, round bay under black cornice
  [283, -2712.7, '70437002000-28-404-3f0--00--2', { kind: 'courtyard' }], // 3419-3431 N Elaine Place: front part higher than the right part, stony slope
  [162.4, -2752.1, '2064100201230--005-3f0--00--1', { high: 14.4 }], // 3438 N Elaine Place: dark arched garage gate, iron balcony over it
  [215.1, -2781.4, '40741011070-0-0004-3f0-d00--4'], // 3445-3449 N Elaine Place: small round arched windows along the ground floor
  [144.4, -2809.5, '40535000021-140c04-3f8-e00--8', { round: true }], // 3456 N Elaine Place: stone ground floor under brick, round corner bays, stone door frame
  [88.5, -2398.6, '50b2-500512008-002-380--00d-5'], // 3255 N Halsted: cornice only at left, low gable at right, french windows below
  [87.1, -2652.3, '204113--500-0--004-3f0--00---'], // 3407 N Halsted: bare long wall behind an iron fence
  [70.4, -2789, '30d38000021-1224-4-3dg-e00--4'], // 3451 N Halsted: stone porch with thick columns and balustrade
  [-440.5, -3241.7, '10k29410650-0224-4-3f21-20--2'], // 3701 N Kenmore: small dark gabled porch, iron fence
  [-439.4, -3250.1, '20235700221-020404-3f2-f10--2'], // 3703 N Kenmore: round brick arches over door and windows
  [-440.9, -3272.6, '10j2e4--650-0244-4-3f01a00---'], // 3711 N Kenmore: long wooden stairs and deck on posts above a garden flat
  [-441.6, -3288, '10o27418650-0240-4-3f04a00--2'], // 3717 N Kenmore: white balcony over the porch, small round windows in the gable
  [-490.1, -3293, '20437002021-080c05-3f0--00--3', { high: 13 }], // 3718 N Kenmore: stone base, wide window between narrow ones
  [-441.5, -3331.5, '20038005500-020404-3f0-d10--1'], // 3731 N Kenmore: top floor set back behind terrace, deep balconies
  [-430.4, -3406.8, '40431305530-0--004-3f0--00--4'], // 3753-3759 N Kenmore: low brick garden wall along the street
  [-493.2, -3490.9, '200370050---0--404-3f0--00--1'], // 3808 N Kenmore: balconies stacked at the left corner, pale stone window frames
  [-444.4, -3496.5, '10o29412650-0204-c-3f11g00--2'], // 3809 N Kenmore: brick base, pediment-like gable
  [-492.4, -3502.3, '204353005---161404-3f0--20--5'], // 3810-3812 N Kenmore: small pointed hood over the door in the middle
  [-491.7, -3511.2, '201270100---020404-3f2-d90--3'], // 3814 N Kenmore: brick porch with ornament over it, glass block below
  [-438.5, -3508.2, '20635005000-050404-3f0-g00--3'], // 3815 N Kenmore: deep brick balconies on both sides, terrace on top
  [-492.2, -3519.6, '204-2000050-080c04-3f2-100--2', { gable: [6.4, 8.4, 1] }], // 3816 N Kenmore: great round stone arch over the ground floor window
  [-446.4, -3520.3, '10v29610650-1220-4-3f01-00--4'], // 3817 N Kenmore: shingles in the gable, white porch stairs, green panels
  [-492.5, -3528.1, '204273000122120404-3fg-e00--4'], // 3818 N Kenmore: low arch over the door, part of a row
  [-447, -3529, '10n28410650-1424-4-3f01800--4', { gable: [7.8, 11.6, 1] }], // 3819 N Kenmore: shingles in the gable, white porch and lattice
  [-493, -3534.3, '201380000120122404-3f0-d00--4'], // 3822 N Kenmore: porch with pale stone columns
  [-450.4, -3536, '10k16415250-0564-4-3f04f00--1'], // 3823 N Kenmore: large round arched window in the gable, brown red eaves
  [-492.7, -3541.5, '30d38010000-1814-4-3f0-d00--4'], // 3824 N Kenmore: bright orange porch roof, painted cream top
  [-443.8, -3546.7, '20032010000-0-5004-3f2--00--2'], // 3825-3827 N Kenmore: brick porches at both sides, each under its own gable
  [-492.7, -3549.8, '20138010140-182c04-3fg-d00--4'], // 3826 N Kenmore: carved keystones over windows, black porch, stone base
  [-492.9, -3557.2, '30d380-00--31820-4-3f4--00--4'], // 3828 N Kenmore: white columns and railings at the stairs
  [-446.8, -3559, '30d2701001231224-4-3f0-600--4'], // 3829 N Kenmore: white columns, turquoise stairs and rails
  [-493.5, -3564.4, '200270020122082404-3fh-e00--2'], // 3830 N Kenmore: left half stands forward and higher, brown wooden porch
  [-445.1, -3566.4, '20047012050-082804-3f10d20--2', { high: 13 }], // 3831 N Kenmore: white gabled porch, iron balconies, stone base
  [-492.2, -3573.1, '10t27410650-1820-4-3f01820--4'], // 3834 N Kenmore: dark blue gable, white open gable over the porch
  [-449.3, -3577.4, '10t26410650-1240-4-3f40e00--4', { gable: [7, 10.6, 3] }], // 3835 N Kenmore: pointed gable over the bay, dormer, blue picket fence
  [-493.1, -3579.8, '204270100122380404-3f0-e00--4'], // 3836 N Kenmore: pointed turret roof over the bay, iron stairs
  [-446.4, -3586.8, '200370000---0--404-3f2--00--3'], // 3837 N Kenmore: open balconies stacked at the right
  [-494.1, -3587.5, '30d36000021-1824-4-3f0-d00--4'], // 3838 N Kenmore: dark wooden porch
  [-492.5, -3596.1, '30d27000021-1824-4-3f0-f00--4'], // 3840 N Kenmore: brown wooden porch, flower garden in front
  [-447.3, -3596.6, '30d370000---12-4-4-3f0--00--4'], // 3841 N Kenmore
  [-493, -3602.8, '30d2701001201824-4-3fg-f00--4'], // 3844 N Kenmore: dark wooden porch
  [-447.8, -3604.6, '202290100123122404-3fg-a00--4'], // 3845 N Kenmore: ivy over the wall, dark red stairs, white porch posts
  [-454.5, -3612.2, '10y25350500-0804-4-3f2-000--3'], // 3847 N Kenmore: dark upright boards, much ivy, terrace on the roof
  [-482.7, -3270.1, '20541105000-050004-3f0--00--3', { high: 13.6 }], // 3710 N Kenmore Ave: grey brick strip in middle, steel balconies, glass corner
  [-439.3, -3302.4, '2042c411650-0214-4-3f01-00--1', { upper: 0xe0dfd9, gable: [8.9, 12.6, 1] }], // 3721 N Kenmore Ave: brick ground floor, long wooden stairs, shingles in the gable
  [-941.5, -3279.4, '30d37000021-1204-4-3d0-e10--4'], // 3717 N Lakewood: stone stairs with thick side walls
  [-944, -3287.5, '30c3620051201224-4-3d0--00--4'], // 3721 N Lakewood: balustrade over the stone porch
  [-944.4, -3298.1, '30d37010021-1224-4-3d0-100--4'], // 3723 N Lakewood: green porch roof on stone columns
  [-944.3, -3307.1, '30d3801001201224-4-3d0-e00--4'], // 3727 N Lakewood: white porch columns, lattice below
  [-943.5, -3325.1, '30c29200021-1224-5-3d0-e00--4', { high: 9.101 }], // 3733 N Lakewood: wide stone stairs, pair of doors under stone porch
  [-944.5, -3337, '30d2700001231224-4-3d0-e00--4'], // 3735 N Lakewood: stone porch, urns by the stairs
  [-944.1, -3344.3, '30d37000021-1224-4-3d0-d00--4'], // 3739 N Lakewood: top floor set back behind the parapet
  [-944.4, -3353.3, '30d3900006001224-5-3d00d40--4', { high: 10.601 }], // 3741 N Lakewood: three dormers in a slate mansard, iron balcony over porch
  [-945.2, -3363, '30d27000021-1224-4-3d0-d00--4'], // 3745 N Lakewood: stone porch columns
  [-945.5, -3372.2, '30d3801006001224-5-3d00-00--4', { high: 10.601 }], // 3747 N Lakewood: three round dormers in a slate mansard
  [-945.8, -3381.1, '30d28000050-1224-4-3d0-d00--4'], // 3751 N Lakewood: green wooden porch, small stone peak over the bay
  [-945.8, -3390.3, '30d27010021-1224-4-3d0-100--4'], // 3753 N Lakewood: dark grey wooden porch
  [-946, -3397.9, '30d28000021-1224-4-3d0-800--4'], // 3757 N Lakewood: grey wooden porch
  [-941.3, -3411, '20037012000-025404-3d1--00--2'], // 3759-3761 N Lakewood: open brick porches on all floors at the left
  [-993.9, -3424.2, '200310000123140004-3d0-e00--8'], // 3762-3766 N Lakewood: pale stone frame with cap round the door
  [-938.9, -3426.5, '40135010040-055404-3d2-f00--2', { round: true }], // 3765-3767 N Lakewood: porch stacks at both ends, stone pediment over the door
  [-955.1, -3475.8, '2042700001200--404-3d2--00--3', { round: true }], // 3801-3811 N Lakewood: long side front, bracketed dark cornice
  [-942, -3502.9, '20337005500-020404-3d0-d10--1'], // 3815 N Lakewood: deep balconies with wooden ceilings, top floor set back
  [-946.5, -3511.9, '30d37000021-1204-4-3d0-f10--4'], // 3817 N Lakewood: stone balustrade over the door
  [-946.7, -3518.4, '30d38000021-1224-4-3d0-d00--4'], // 3821 N Lakewood: twin house, wide porch shared with the left half
  [-946.9, -3527.3, '30d38000021-1824-4-3d0-d00--4'], // 3823 N Lakewood: twin house, wide porch shared with the right half
  [-947.1, -3535, '30d27010050-1224-4-3d0-f00--4'], // 3825 N Lakewood: pointed stone peak over the bay, orange wooden porch
  [-876.8, -3041.8, '40037710300-0--504-3d0--00--4', { round: true }], // 3600-3610 N Magnolia: corner house, long side with bands of stone
  [-886.9, -3071.8, '30d28010021-1864-4-3d0-e00--4'], // 3616 N Magnolia: sloping shingled canopy over the door
  [-887.2, -3081.3, '30d27000021-1824-4-3d0-d00--4', { high: 8.801 }], // 3618 N Magnolia: dark porch roof
  [-886.7, -3090.2, '30d2700001201824-4-3d0-d40--4'], // 3620 N Magnolia: black ornate crown with peak and balls, balcony over the porch
  [-838.5, -3092.2, '30c2720001231224-4-3dg-e40--4'], // 3621 N Magnolia: curved balustrade over the porch, round bay
  [-886, -3100.9, '30d27000050-1804-4-3d0-d10--4', { high: 8.801 }], // 3624 N Magnolia: small stone peak over the bay, balcony over the door
  [-838.8, -3101.1, '30c382000---1224-4-3d0-100--4'], // 3625 N Magnolia: wide porch roof on pale posts
  [-889.2, -3108.8, '30f37700121-1824-4-3dg--00--4'], // 3628 N Magnolia: dark red brown rough stone, dark porch
  [-839.7, -3109.7, '30d37000021-1224-4-3d0-d00--4'], // 3629 N Magnolia: oval window beside the door, solid stone balcony
  [-885.1, -3120.6, '20037002021-080504-3d0--00--3'], // 3630 N Magnolia: pale stone bands across the brick
  [-839.8, -3120.1, '30d36000050-1224-4-3d0-e20--5'], // 3631 N Magnolia: tall stone peak over the bay, thin gabled porch
  [-886.7, -3126.6, '30d28000021-1824-4-3d0-d00--4'], // 3632 N Magnolia: stone porch with solid balcony
  [-839.8, -3129.1, '30d27410040-1224-4-3d0-e00--4'], // 3635 N Magnolia: white wooden porch and stairs, small dome shape over bay
  [-887.7, -3137.4, '30d27010021-1824-4-3d0-100--4'], // 3636 N Magnolia: stone porch with balustrade
  [-838.2, -3138.3, '30d37010021-1224-4-3d0-e40--4'], // 3637 N Magnolia: stone balustrade over the porch
  [-839.4, -3146, '200-20020600020c04-3dh-d10--2', { high: 8.701 }], // 3639 N Magnolia: slate mansard with two dormers, stone base
  [-887.8, -3147.3, '30d27000021-1824-4-3d0-d00--4'], // 3640 N Magnolia: stone porch with balustrade
  [-888.2, -3156, '30d27000521-1824-4-3d0--00--4', { high: 8.801 }], // 3642 N Magnolia: stone balcony with pierced railing, terrace on the roof
  [-838.5, -3156.9, '30c27200021-1204-4-3d0-f00--4'], // 3643 N Magnolia: small window beside the door
  [-887.7, -3165.9, '30d37000021-1824-4-3d0-d00--4'], // 3644 N Magnolia: pierced stone balcony over a wide porch
  [-840.7, -3165.9, '30c28210021-1224-4-3d0-f00--4'], // 3645 N Magnolia: shingled porch roof
  [-888.1, -3173.6, '20131012500-085004-3d0-d00--1'], // 3646 N Magnolia: open brick porches on all floors, green tile roof edge
  [-842, -3174.2, '202370000120122504-3d0-e00--4'], // 3649 N Magnolia: pale stone bands across the brick, white porch
  [-887.7, -3183.7, '201320125123025004-3d0--00--1'], // 3650 N Magnolia: open brick porches on all floors, large bracketed white cornice
  [-840.5, -3184.7, '30c3820001201224-4-3d0-d00--4'], // 3653 N Magnolia: stone porch columns
  [-894.2, -3197.5, '20137010021-120404-3d0-d10--4'], // 3656 N Magnolia: brick porch at a corner lot, toothed brick below parapet
  [-895.8, -3230, '200-3011530-05-404-3d0--00--5'], // 3700 N Magnolia: long block with battlements
  [-889.1, -3240, '20737110021-183404-3d0-d00--4'], // 3704 N Magnolia: orange yellow brick, dark porch roof on brick piers
  [-840.2, -3241.6, '30d28000021-1224-4-3d0-d80--4'], // 3705 N Magnolia: stone porch with balustrade, red lamps, glass block below
  [-888, -3249.5, '30d36000021-1804-4-3d0--00--4'], // 3706 N Magnolia
  [-841.5, -3250.5, '30d37010021-1224-5-3d0-e00--4', { high: 12.001 }], // 3707 N Magnolia: heavy stone balustrades, top floor set back behind terrace
  [-890, -3259.8, '30d39010021-1824-4-3d0-d00--4'], // 3710 N Magnolia: stone porch with balustrade
  [-840.3, -3259.1, '30d2800002131820-4-3d4-d00--4'], // 3711 N Magnolia: round stone arch window below, rough stone, toothed balcony
  [-889.4, -3267.5, '30d27020050-1824-4-3d0-100--4'], // 3712 N Magnolia: pointed peak and small stone knobs on the parapet
  [-841.1, -3268.7, '30d28000021-1220-4-3d0-e00--4'], // 3713 N Magnolia: stone porch with balustrade
  [-889.5, -3278.9, '30d37010021-1824-4-3d0-d00--4'], // 3716 N Magnolia: iron balcony over a stone porch
  [-841.3, -3278.3, '30d390100---1224-4-3d0-a40--5'], // 3717 N Magnolia: narrow stone porch with balcony, small square window beside
  [-891.8, -3287.2, '30d27000021-1824-4-3d0-e00--4'], // 3718 N Magnolia: orange wooden stairs, white columns, black porch roof
  [-843.6, -3288.1, '30d3701001201224-4-3d0-d00--4'], // 3719 N Magnolia: brown wooden porch
  [-890.4, -3296, '20437012070-280414-3dh--00--1'], // 3722 N Magnolia: parapet like battlements, small stone diamonds
  [-842.3, -3298.2, '30d3850051201224-4-3d0-d00--4'], // 3723 N Magnolia: dark metal porch roof on white posts, iron fence
  [-891, -3305.7, '30d37000021-1824-4-3d0-d00--4'], // 3724 N Magnolia: white porch roof, lattice, white stairs
  [-842.5, -3306.2, '30d38000521-1224-4-3d0-100--4'], // 3725 N Magnolia: stone porch with solid balustrade, iron fence
  [-889.2, -3313.6, '30d37000021-1824-4-3d0-f40--4'], // 3728 N Magnolia: black wooden porch with balcony
  [-842.4, -3315.4, '30d39050521-1224-4-3d0-e00--4'], // 3729 N Magnolia: stone porch with balusters on top
  [-891, -3322.5, '30d37000021-1824-4-3d0-a00--4'], // 3730 N Magnolia: stone porch with balustrade
  [-842.2, -3323.8, '30d29050550-1224-4-3d0-f20--4'], // 3731 N Magnolia: pointed stone gable over the bay, balustrade over stone porch
  [-889.7, -3331, '201374125123226004-3dh--00--2'], // 3734 N Magnolia: wide strips of glass in former porches
  [-844.5, -3333.8, '30d37030521-1224-4-3d0-e80--4'], // 3735 N Magnolia: green edge of porch roof, glass blocks in basement
  [-890.3, -3341, '30d27010040-1824-4-3d0-100--4'], // 3736 N Magnolia: small curved top over the bay
  [-843.9, -3342.9, '30d39050521-1224-4-3d0-d00--4'], // 3737 N Magnolia: grey porch roof on square posts, wide stone stairs
  [-889.9, -3350.1, '30d3700001201824-4-3d0-e00--4'], // 3740 N Magnolia: white porch and white stairs
  [-841.9, -3351.9, '30d29000521-1224-4-3d0-d80--4'], // 3741 N Magnolia: stone porch with solid balustrade, glass blocks, iron fence
  [-891.2, -3358.3, '20235012521-280404-3dh--00--2'], // 3742 N Magnolia: stone framed brick panels between wide windows
  [-839.4, -3360.3, '30d38410521-1224-4-3d0-e00--4'], // 3743 N Magnolia: dark grey porch roof, hedge behind iron fence
  [-844.6, -3370.9, '20227010500-183504-3d0-d00--4'], // 3745 N Magnolia: dark brown brick ground floor, thick brown porch piers, stone bands
  [-891.6, -3368.3, '30d37000021-1824-4-3d0-d00--4'], // 3746 N Magnolia: pale porch roof
  [-892.3, -3377.3, '30d380000---1824-4-3d0-d00--4'], // 3748 N Magnolia: rough stone, stone porch with solid balcony
  [-842.7, -3379.1, '30d27010550-1224-4-3d0-e00--4'], // 3749 N Magnolia: tall carved pointed gable over bay, small curved gable beside
  [-892.5, -3386.4, '30d360000---1824-4-3d0-e00--4'], // 3752 N Magnolia: rough stone, stone porch with solid balcony
  [-845, -3387.9, '30d28410550-1224-4-3d0-080--4'], // 3753 N Magnolia: small pointed gable over the bay, glass blocks
  [-892.4, -3396.2, '30d370000---1824-4-3d0-a00--5'], // 3754 N Magnolia: rough stone, stone porch
  [-844.7, -3396.8, '20628000500-12250c-3d0-f00--4'], // 3755 N Magnolia: pale stone bands at the top, dark porch roof on white posts
  [-894, -3404.3, '30d3700006001824-4-3d00140--4', { high: 10.801 }], // 3758 N Magnolia: twisted stone columns, iron balcony over the porch
  [-845.1, -3405.9, '30d29000570-1224-4-3d0-e00--4'], // 3759 N Magnolia: white wooden porch and stairs
  [-894.3, -3413.2, '30d3802006001824-4-3d00d00--4', { high: 10.801 }], // 3760 N Magnolia: stone porch with balustrade, dark dormer storey on top
  [-845.3, -3415.1, '30d2a000540-1224-4-3d0-140--4'], // 3761 N Magnolia: wavy stone parapet, balustrade over porch, wide stone stairs
  [-900.1, -3426.7, '400350000123140c04-3d0-d00--8', { round: true }], // 3762-3764 N Magnolia: stone base, pale stone frame round the door
  [-845, -3428, '20435011540-051504-3d0-e80--3', { round: true }], // 3763-3765 N Magnolia: brick bands, pointed stone door surround, glass blocks in basement
  [-533.7, -3294.7, '60r33501500-0500-4-3f0-g10--3'], // 3721 N Seminary: side walls of brick stand higher, terrace on top, wood at entry
  [-535.4, -3338.2, '10t2a4-8550-0254-4-3f01000--1', { gable: [7.4, 10.4, 0] }], // 3733 N Seminary: unpainted wooden porch with balcony above, white shingles in gable
  [-538.2, -3393.1, '10o12411550-0820-4-3f01-00--1', { gable: [5.1, 8.9, 4] }], // 3751 N Seminary: barn-shaped gable, brown wooden fence, overgrown garden
  [-555.9, -3742.1, '40137012570-0--604-3f0--00--2', { round: true }], // 3945 N Seminary: pale stone quoins at the corner
  [-329.6, -2838.1, '20445018000-055404-3d0-f00--2', { high: 12.6, round: true }], // 3501 N Sheffield: pale stone balusters on deep balconies at both sides, set back top
  [-329.3, -2851, '200361102120120c04-3d8-810--5'], // 3505 N Sheffield: grey metal bay, paired arched windows, limestone ground floor, creeper
  [-332.3, -2873.6, '202360000122120504-3d0--10--4'], // 3513 N Sheffield: bands of pale stone, heavy stepped brick cornice
  [-332.3, -2965.1, '60m2811051201264-4-3e0-a00-d4'], // 3543 N Sheffield: black awning over door, big blue spruce
  [-333.7, -2976.1, '20427010500-14240c-3e0-f00--8'], // 3545-3547 N Sheffield: twin house, one wide wooden porch, pale brick at top
  [-336.8, -3109.2, '20737050012105540c-3e0--00--6'], // 3621-3625 N Sheffield: projecting wings, balconies in the middle, arched ground windows
  [-328.8, -3152.4, '202-70100120120405-3e0--10--4', { high: 21.601 }], // 3637 N Sheffield: seating stand on steel frame on the roof
  [-329.9, -3162.1, '207-8000500-120c05-3e8-f10--5', { high: 21.701 }], // 3639 N Sheffield: steel stands on roof, two stone arches at entry, limestone ground floor
  [-394.8, -3243.7, '407-5012000-055c04-3e0-d00--5'], // 3700-3706 N Sheffield: dark iron balconies in recesses, stone base, high plain parapet
  [-395.4, -3421.5, '20235000521-140c04-3e8-f10--8'], // 3758-3760 N Sheffield: pale stone ground floor, round arched entry
  [-396.6, -3530.1, '30d3601051201404-4-3e0-d10--8'], // 3818-3820 N Sheffield: round arched door with small arched windows beside
  [-398.4, -3556.2, '204380000---120c04-3e0-d10--4'], // 3828 N Sheffield: round arched stone door surround, stone base
  [-401.3, -3563.7, '205210110123020004-3e1-d10--2'], // 3830 N Sheffield: white arched door surround, large white window frame, carved brackets
  [-396.7, -3591, '30d35030521-1404-4-3e0-d10--a'], // 3838-3840 N Sheffield: round arched entry between columns under a stone pediment
  [-396.9, -3608, '30d35030521-1404-4-3e0-d10--a'], // 3842-3844 N Sheffield: round arched entry between columns under a stone pediment
  [-398.6, -3740.6, '5023-710012232-0022374--00-a8', { round: true }], // 3928-3934 N Sheridan Road: row of round bays, one a corner turret
  [-407.5, -3783.7, '60j--4--500-02-0-2g370--00---'], // 3944 N Sheridan Road: low store beside the elevated railway, grey shutters
  [-232.4, -2856.4, '20737000012012-c04-3f0--00--5'], // 3507-3509 N Wilton: painted ochre, heavy bracketed cornice, stone base
  [-228.5, -2868.3, '20642005000-021004-3f1--00--2', { high: 13.6, sashes: '1 3' }], // 3511 N Wilton: narrow and tall, four windows in a row on top floor
  [136.2, -3056.1, '405--402650-05-002-3d0--00--4'], // 722-728 W Addison: half timber panels on upper floor, arched shop windows, chimney
  [99.2, -3066.7, '40735010540-140404-3d0-d10--a', { kind: 'courtyard' }], // 740-750 W Addison: blind arches in brick over top windows, red brick base
  [-451.3, -2943.8, '5027-105500-05-002-3e0--00--2'], // 1027 W Addison: grey upper storeys set back, large glass fronts
  [-479.9, -3002.6, '60r--105500-0--0-2-3f0--00--1'], // 1031-1035 W Addison: black frame round a long glass front
  [-621.5, -3038.5, '10j21500650-1800-4-3f00d00--5'], // 1110 W Addison: white boards with black windows, set back wing at right
  [-631.4, -3042.2, '10j294-0650-0250-4-3f21a00--3'], // 1114 W Addison: porch and balcony cut into left corner, worn paint, wooden stairs
  [-638.7, -3044.5, '20039000050-120404-3f00d00--4'], // 1116 W Addison: stairs of pale stone, small window over the door
  [-745.6, -3055.1, '204-13---50-050004-3f0-100---'], // 1150 W Addison: small low building, white garage door left, wide window right
  [-793.4, -3042.3, '200350105---180004-3f0-a00--4'], // 1206 W Addison: round clipped shrubs, iron fence, white door frame
  [-802.5, -3045.5, '204320100---12-004-3d0--00--4'], // 1210 W Addison: corner house, bushes and iron fence before it
  [-820.8, -3039.5, '20035010530-180004-3dg-a00--4'], // 1216 W Addison: round clipped shrubs, iron fence
  [-833.3, -2986.3, '30d29010521-1224-4-3d0--60--4'], // 1221 W Addison: pointed stone gablet on the bay, balustrade over the porch
  [-840.3, -2986.1, '30d27010521-1824-4-3d0-f40--4'], // 1223 W Addison: half of twin house, stone balcony over porch
  [-849.5, -2987, '30d3900006201824-4-3f00d00--5', { sashes: 'B 1 1', high: 10.301 }], // 1225 W Addison: black mansard floor with three pointed dormers, black balcony over door
  [-858.6, -2986.9, '30d27000550-1220-4-3dg-e60--4'], // 1229 W Addison: half of twin house, pointed gable over bay, balustrade over porch
  [-867.7, -2986.7, '30d29010500--820-4-3dg-g00---'], // 1231 W Addison: stone porch with columns, broad stone stairs
  [-876.8, -2986.6, '30d27410521-1814-4-3d0-d20--4'], // 1235 W Addison: black gabled hood over the door
  [-884.8, -2984.9, '30d29410570-1820-4-3d0--40--4'], // 1237 W Addison: stone balcony over the porch
  [-894.9, -2986.1, '30d29010530-1824-4-3d0-e00--5'], // 1241 W Addison: stone balusters over the porch
  [-904.3, -2985.9, '30d27000521-18-4-4-3f0--00---'], // 1243 W Addison
  [-912.3, -2985.1, '30d2801051201820-4-3d0-a20--4'], // 1247 W Addison: black gabled porch roof
  [-662, -3042.2, '20236010050-12-804-3d00-00--4', { gable: [10, 12.6, 91] }], // 1124 W Addison St: pale stone base, low gable
  [353.8, -2451.1, '20035010500-055404-3d0-e80--4'], // 630-632 W Aldine: wooden balconies at both ends, glass blocks in basement
  [306.6, -2405.6, '204480010123050404-3d0-d10--5', { high: 13.4 }], // 647 W Aldine: long new block, stone frames round windows, several stairs
  [298.7, -2408.9, '2044800101230-0404-3d0-d10--3'], // 651 W Aldine: long new block, stone frames round windows, small stair windows
  [291.7, -2395.3, '200313100122020004-3d2-410--3'], // 653 W Aldine: round arched door and two arched windows on ground floor
  [282.4, -2404.4, '10m29412550-0824-4-3d11d00--2'], // 655 W Aldine: green porch roof on white posts, white stairs
  [248.4, -2454.8, '20047012000-080c04-3d0--10--1', { high: 13.4 }], // 664 W Aldine: narrow new house, limestone base, balconies at right side
  [206.8, -2448.7, '206290305123120504-3d0-e00--4'], // 710 W Aldine: dark stairs, stone band between floors
  [197.7, -2402, '60m45112500-0254-5-3d0--00--1', { high: 14.8 }], // 717 W Aldine: open balconies in a lower left part, drive under them
  [191.7, -2460.8, '20045002000-080004-3d0--10--1'], // 718 W Aldine: iron balcony with plants, tall ground window, storeys set back
  [187.1, -2398.1, '207411305---080004-3d0-d00--4'], // 719 W Aldine: small iron balconies in second row, bars on ground windows
  [184.3, -2449, '20345008500-055c05-3d0-g00--2', { high: 14.6 }], // 720 W Aldine: deep balconies at both sides, top set back, limestone base
  [176.8, -2449.6, '20345008500-055c05-3d0-g00--2', { high: 14.6 }], // 722 W Aldine: deep balconies at both sides, top set back, limestone base
  [166.9, -2397.6, '30c352105---1804-4-3d0-d90--4'], // 723-727 W Aldine: round arched door under a stone pediment, glass blocks
  [157.3, -2400.9, '20045001000-025404-3dh--00--2', { high: 13.2 }], // 729 W Aldine: deep dark balconies at left, drive down under them
  [146.8, -2401.8, '30d350105---1805-4-3d0-e10--4', { high: 11.8 }], // 733 W Aldine: striped rough stone, balustrade over round arched door
  [129.1, -2403.5, '20041012030-0-0004-3d0--00--3', { high: 12.4 }], // 737-741 W Aldine: row of new town houses, french windows with iron rails
  [199.5, -2449.1, '30c47201500-0--4-4-3d0--00--2', { high: 13.6 }], // 716 W Aldine Ave 3: deep balcony on third floor, glass set back top between side walls
  [174.6, -2902.5, '30d39000500-1824-4-3dg--00--4'], // 729 W Brompton: stone porch with columns
  [160.3, -2903.8, '20436008500-055c05-3d0-d00--2', { high: 13.4 }], // 735 W Brompton: deep balconies both sides, arched door, top set back, limestone base
  [175.4, -2499.1, '2004a002000-080404-3d0-d10--1', { high: 13.6 }], // 723 W Buckingham  Pl 2: deep loggia on second floor, very large windows
  [136.2, -2546.2, '20245012050-080404-3d0-800--3', { high: 13.4 }], // 734 W Buckingham Pl 3: half round window in the gable, small arched windows at both sides
  [374.4, -2504.4, '20047000521-085104-3dg-g00--1', { high: 13.6 }], // 625 W Buckingham Place: striped brick and stone, deep balconies, top floor set back
  [237.5, -2545.6, '201350105122140c04-3d0-810--8', { round: true }], // 700-702 W Buckingham Place: round towers at both ends, pale stone entry and base
  [223.7, -2502, '200450085120055c04-3d0-d00--2', { high: 13.6 }], // 707 W Buckingham Place: deep balconies both sides, limestone entry and base
  [214.7, -2503.3, '200450085120055c04-3d0-d00--2'], // 711 W Buckingham Place: deep balconies both sides, limestone entry and base
  [125.5, -2539.1, '20035002030-280414-3dh-f00--2'], // 738 W Buckingham Place: brick patterns with small diamonds, side lights at door
  [105.8, -2542.4, '20247008000-0-5c05-3d0--00--1', { high: 14.4 }], // 744 W Buckingham Place: deep balconies with iron rails, top set back, limestone base
  [-431.5, -3647.7, '20133000000-055004-3f2--00--2'], // 1014 W Byron: brick porches three floors high in the middle, arched entrance
  [-435.3, -3611.6, '20135012570-050404-3f0-d00--4'], // 1017 W Byron: dark brick strips in the middle, arched stair window
  [-451.5, -3654.9, '40231000500-121804-3f8--00--c'], // 1018-1024 W Byron: long row, stone ground floor under brick, low brick garden wall
  [-481.9, -3651.2, '40033010500-14080c-3f8--10--c'], // 1028-1036 W Byron: two equal blocks, pale stone ground floor, brick garden wall
  [-500.4, -3611.2, '200327105---0--004-3f0--00--4', { round: true }], // 1035-1041 W Byron: corner house, bare lower wall with pale base
  [-506.9, -3652, '20835000500-140104-3f0-d10--8'], // 1038-1042 W Byron: tan brick band at top, pediment over door, brick garden wall
  [-523.8, -3650.5, '20435010500-140804-3f8-d10--8'], // 1044-1046 W Byron: pale stone ground floor, brick garden wall
  [-541, -3655, '20035700500-140404-3f0-d10--8'], // 1048-1050 W Byron: carved stone columns at the door, brick garden wall
  [411.1, -2845, '20127310550-0--404-3d02-00--5'], // 617-619 W Cornelia: broad brick gable with stepped shoulders
  [155.8, -2855.7, '20032012540-050004-3d0-f10--2'], // 724-726 W Cornelia: two raised curved gables, small wings set back at both sides
  [90.1, -2809.4, '204350100120120c04-3dc-d00--4'], // 749 W Cornelia: black metal bay, limestone ground floor, three narrow ground windows
  [-229.5, -2840.7, '200510121---051805-3f8-d00--2', { high: 16.4, round: true }], // 924 W Cornelia: dark red iron balconies, ivy, limestone ground floor
  [-899.8, -2939.2, '20327700550-183004-3g01e20--4', { gable: [8, 12.1, 92] }], // 1242 W Eddy: terrace under the gable, pediment over porch, tall chimney
  [-909.1, -2934.4, '200290------083004-3g0-d00---'], // 1244 W Eddy: curved brick parapet over the porch
  [-352.8, -3518.1, '40435002021-055404-3f0--00--2', { round: true, sashes: '3 3' }], // 954 W Grace: deep brick balconies with stone balusters in the middle, patterned brick frieze
  [-512.7, -3474.7, '20227010000218040c-3d4-e10--4'], // 1042 W Grace: round arched entry with keystone, dark red stairs, pale base
  [-858.1, -3467.9, '5062-610512118-002-3d4--004-5'], // 1222-1226 W Grace: green metal bays at both ends, one with pointed roof
  [-896.1, -3470.3, '5002-0105---02-002-3d2--004-2'], // 1236 W Grace: shop window covered with panels
  [-904.6, -3474.1, '30d27010521-1220-4-3d0-d00--4'], // 1240 W Grace: dark metal porch roof, iron fence
  [-912.3, -3474.4, '200280105122122504-3d0-f00--4', { high: 8.901 }], // 1242 W Grace: white wooden porch with columns, stone bands
  [-930.4, -3469.6, '200370---21-0-5404-3d0--00---'], // 1248 W Grace: deep balconies between brick piers, top floor set back
  [-940.5, -3470.9, '200310125---080004-3d1-d00--2'], // 1250 W Grace: rainbow painted on bricked up shop front, high dark ribbon window
  [-503.8, -3800.3, '206236-0-120054004-3f0--00---'], // 1037 W Irving Park Road: green shutters, dark green porch, iron fence
  [-512.8, -3804.1, '20125310530-055004-3f2-d00--2'], // 1041 W Irving Park Road: wide porch on two floors with brick piers, white roof edge
  [-523.4, -3803.9, '20022010000-082204-3g0--40---'], // 1043-1045 W Irving Park Road: balcony over the porch, brick quoins, high hedge
  [320.6, -2314.9, '30d3901001203824-4-3d0-e60--5'], // 643 W Melrose: pointed turret roof over bay, stone balustrade over porch
  [306.1, -2321.3, '208450010600080404-3d00-10--5', { high: 15.101 }], // 647 W Melrose: black top floor with wide overhanging roof, arched ground openings
  [290.1, -2309.4, '40041002330-080004-3d1-d00--2'], // 651-655 W Melrose: two raised stepped parapets
  [280.5, -2322.8, '20446008500-025404-3d0--00--1', { high: 14.2 }], // 657 W Melrose: deep balconies with brick piers, two storeys set back
  [197.3, -2364.9, '20441012000-050204-3d0-d10--4', { high: 15.8 }], // 714 W Melrose: pale stone quoins, small balconies in the middle
  [200.2, -2319.7, '20139002000-080404-3dh-e10--2', { high: 13.2 }], // 717 W Melrose: stone framed tall window strip, top floor set back
  [122.4, -2362.7, '2013c001000-020405-3dh-e00--2', { high: 14 }], // 740 W Melrose: high stone stairs, taller part over the door
  [101, -2364.2, '20737012530-0--404-3d0--00--4'], // 742-748 W Melrose: row of six windows on top floor, wooden pergola on roof
  [89, -2323.1, '20422202500-2--004-3d0--00--1'], // 759 W Melrose: modern row, beige box bays with gridded windows above brick wall
  [83.5, -2322.9, '20422202500-28-004-3d0--00--1'], // 761 W Melrose: modern row, beige box bays with gridded windows above brick wall
  [77.9, -2322.6, '20422202500-28-004-3d0--00--1'], // 763 W Melrose: modern row, beige box bays with gridded windows above brick wall
  [137.4, -2363.3, '20145011000-050404-3d0-g10--4', { high: 13.4 }], // 736 W Melrose St 3W: stone panels between windows, stair windows in the middle
  [147.4, -2314.1, '203460---21-025404-3d0--00---', { high: 13.6 }], // 733 W Melrose St Unit 3: arched brick loggias on two floors, top floor set back
  [-392.1, -2699.6, '204350105122140504-3d0-f90--7'], // 1009-1011 W Newport: pale band under the top, glass blocks in basement
  [-659.3, -3098.6, '10j27411550-0804-4-3f14d10--2', { gable: [7.4, 10.9, 92] }], // 1115 W Patterson: low gable with arched window, black door surround, brick base
  [-669.4, -3093.9, '20031000521-020104-3f0-d00--4'], // 1117 W Patterson: pale stone bands, right part higher and forward
  [-685.9, -3099.8, '10l29412550-0840-c-3f11100--2'], // 1123 W Patterson: unpainted wooden porch, white balcony over the doors
  [-693.3, -3099.2, '10j26410550-1820-c-3f01a00--4', { gable: [7.6, 11.4, 91] }], // 1125 W Patterson: shingles in the gable, wooden balcony over doors
  [-709.3, -3139.8, '20432351500-0--005-3f0--80--1', { high: 9.301 }], // 1130 W Patterson: tall narrow strip of glass blocks at left
  [-708.6, -3095.6, '60t36513500-0810-4-3f0-a00--9'], // 1131 W Patterson: blue tower with grids of small square windows, dark curved roof beside
  [-716.1, -3093.2, '10k2c410650-1820-4-3f02-00--4'], // 1133 W Patterson: white wooden porch, stairs that run sideways
  [-728.4, -3140.9, '204310180123050004-3f0-d10--2'], // 1134-1138 W Patterson: iron railings before tall windows, wide double house
  [-723.8, -3095.7, '10o29412550-0864-c-3f11100-d2', { gable: [8.8, 12.1, 91] }], // 1135 W Patterson: black awning over two doors, shingled front
  [-739.7, -3138.9, '10n19412550-0-40-4-3f01-00--1', { gable: [6, 9.9, 91] }], // 1140 W Patterson: half round window over triple window, white porch with grey roof
  [-735, -3094.4, '20435001000-050404-3f0-700--3'], // 1141 W Patterson: stone framed windows with iron rails, bright blue door frame
  [-747.5, -3136.8, '10p2e412650-0810-4-3d13500--2', { sashes: '3 1' }], // 1142 W Patterson: dark green eaves, dormers on the side roof, long wooden stairs
  [-746.6, -3104.2, '204313105121220000-3d4-d00--3'], // 1143 W Patterson: green metal corner bay above the ground floor
  [345.5, -2653.8, '40735010530-120404-3f0-d80--5'], // 628-634 W Roscoe: raised parapet over bay, glass blocks in basement
  [-344.5, -3600.1, '5055-010070-0--002-3e0--00a-7', { high: 21.6, round: true, kind: 'industrial' }], // 957 W Sheridan Road: white ornaments hanging from the parapet, glass ground floor
  [456.8, -2773.8, '208-1015500-056004-3d0--00-d4'], // 603 W Stratford Place: plain low block set back behind a yard, black awning
  [396.5, -2760.3, '200410103120050004-3d0-d00--6', { high: 14.6 }], // 623-625 W Stratford Place: white portico with pediment round the door, garage opening at left
  [153.2, -3271.7, '20037012050-0--404-3d0--00---'], // 734-736 W Waveland: corner house, pointed parapet, pale stone round front windows
  [-478.7, -3243.4, '20435012521-029404-3e1-d80--2', { high: 11.801 }], // 1032 W Waveland: enclosed porches with red panels at the right end, glass blocks
  [-485.9, -3240.4, '20435012540-059404-3e0-d00--3', { high: 11.801 }], // 1034 W Waveland: curved stone ornament on parapet, enclosed porches with red panels
  [-504.9, -3249.2, '20435012540-089404-3e0-d00--4'], // 1040-1042 W Waveland: enclosed porches at left under green tiles, curved ornament on parapet
  [-516.5, -3254.1, '20435012540-089404-3e0-d80--4', { high: 11.801 }], // 1044 W Waveland: enclosed porches under green tiles, curved ornament on parapet, glass blocks
  [-523.8, -3252.8, '20435012540-089404-3e0-d00--4'], // 1048 W Waveland: enclosed porches under green tiles between two equal blocks
  [-548.7, -3197.3, '20119620500-026004-3f2-400-42', { sashes: '1 1' }], // 1053 W Waveland: low brick house beside stadium, brick stairs along the wall, small green awning
  [-718.2, -3194.2, '10t31410550-1810-4-3f00e00--4'], // 1147 W Waveland: round ornament and shingles in the gable, wooden balcony over door
  [-725.9, -3194.5, '10q26512650-0804-4-3f11810--2'], // 1149 W Waveland: black window frames with caps, iron fence
  [-733.8, -3188.3, '20141310330-280004-3fg--10--4'], // 1151 W Waveland: second small door at the left
  [-746.4, -3185.1, '40135012521-0-1404-3d0-e20--5', { round: true }], // 1155 W Waveland: two entries with small pediments, small arched ornaments near the top
  [-794, -3238.5, '400350115---051404-3d0-f80--3', { round: true }], // 1200-1212 W Waveland: curved hood on brackets over door, glass blocks beside it
  [-793.4, -3199.9, '40137010521-0--504-3d0--00--4', { round: true }], // 1201-1209 W Waveland: corner house, bands of pale stone
  [-835.8, -3198.5, '40037010550-0--404-3d2--00--3', { round: true }], // 1215-1223 W Waveland: orange brick parapet with low gable, plain wall
]);
